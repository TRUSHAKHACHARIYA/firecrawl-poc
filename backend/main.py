import os
import time
import hashlib
import logging
from typing import Optional
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, HttpUrl, field_validator
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from cachetools import TTLCache

# ── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("firecrawl-poc")

# ── In-memory cache (TTL = 10 min, max 500 entries) ──────────────────────────
cache: TTLCache = TTLCache(maxsize=500, ttl=600)

# ── Rate limiter ──────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Firecrawl POC backend starting up…")
    yield
    logger.info("Firecrawl POC backend shutting down…")


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Firecrawl POC API",
    description="Production-ready Firecrawl Web Scraper Dashboard API",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Schemas ───────────────────────────────────────────────────────────────────
class ScrapeRequest(BaseModel):
    url: str
    api_key: str
    formats: list[str] = ["markdown", "html", "screenshot"]
    only_main_content: bool = True
    timeout: int = 30000

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return v.strip()

    @field_validator("api_key")
    @classmethod
    def validate_api_key(cls, v: str) -> str:
        if not v.startswith("fc-"):
            raise ValueError("Invalid Firecrawl API key format (must start with 'fc-')")
        return v.strip()


class CrawlRequest(BaseModel):
    url: str
    api_key: str
    limit: int = 10
    formats: list[str] = ["markdown"]

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return v.strip()

    @field_validator("limit")
    @classmethod
    def validate_limit(cls, v: int) -> int:
        if v < 1 or v > 50:
            raise ValueError("Crawl limit must be between 1 and 50")
        return v


class MapRequest(BaseModel):
    url: str
    api_key: str

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return v.strip()


# ── Helpers ───────────────────────────────────────────────────────────────────
def _cache_key(prefix: str, url: str, api_key: str) -> str:
    digest = hashlib.sha256(f"{api_key}:{url}".encode()).hexdigest()[:16]
    return f"{prefix}:{digest}"


async def _call_firecrawl(
    endpoint: str,
    api_key: str,
    payload: dict,
    timeout: int = 60,
) -> dict:
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(
            f"https://api.firecrawl.dev/v1/{endpoint}",
            json=payload,
            headers=headers,
        )
        if resp.status_code == 401:
            raise HTTPException(status_code=401, detail="Invalid Firecrawl API key.")
        if resp.status_code == 402:
            raise HTTPException(status_code=402, detail="Firecrawl quota exceeded.")
        if resp.status_code == 429:
            raise HTTPException(status_code=429, detail="Firecrawl rate limit hit. Retry shortly.")
        if resp.status_code >= 500:
            raise HTTPException(status_code=502, detail="Firecrawl service error. Try again later.")
        resp.raise_for_status()
        return resp.json()


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "service": "firecrawl-poc", "version": "1.0.0"}


@app.post("/api/scrape")
@limiter.limit("20/minute")
async def scrape(request: Request, body: ScrapeRequest):
    """Scrape a single URL and return structured content."""
    cache_key = _cache_key("scrape", body.url, body.api_key)
    if cache_key in cache:
        logger.info("Cache HIT for scrape: %s", body.url)
        return {**cache[cache_key], "cached": True}

    logger.info("Scraping URL: %s", body.url)
    t0 = time.perf_counter()

    payload = {
        "url": body.url,
        "formats": body.formats,
        "onlyMainContent": body.only_main_content,
        "timeout": body.timeout,
    }
    data = await _call_firecrawl("scrape", body.api_key, payload, timeout=60)

    elapsed = round((time.perf_counter() - t0) * 1000)
    result = {
        "success": data.get("success", False),
        "data": data.get("data", {}),
        "elapsed_ms": elapsed,
        "cached": False,
    }
    cache[cache_key] = result
    return result


@app.post("/api/crawl")
@limiter.limit("5/minute")
async def crawl(request: Request, body: CrawlRequest):
    """Crawl a website up to N pages."""
    cache_key = _cache_key("crawl", body.url, body.api_key)
    if cache_key in cache:
        logger.info("Cache HIT for crawl: %s", body.url)
        return {**cache[cache_key], "cached": True}

    logger.info("Crawling URL: %s (limit=%d)", body.url, body.limit)
    t0 = time.perf_counter()

    payload = {
        "url": body.url,
        "limit": body.limit,
        "scrapeOptions": {"formats": body.formats},
    }
    data = await _call_firecrawl("crawl", body.api_key, payload, timeout=120)

    elapsed = round((time.perf_counter() - t0) * 1000)
    result = {
        "success": data.get("success", False),
        "data": data.get("data", []),
        "total": len(data.get("data", [])),
        "elapsed_ms": elapsed,
        "cached": False,
    }
    cache[cache_key] = result
    return result


@app.post("/api/map")
@limiter.limit("10/minute")
async def map_site(request: Request, body: MapRequest):
    """Return the sitemap / URL list for a domain."""
    cache_key = _cache_key("map", body.url, body.api_key)
    if cache_key in cache:
        logger.info("Cache HIT for map: %s", body.url)
        return {**cache[cache_key], "cached": True}

    logger.info("Mapping URL: %s", body.url)
    t0 = time.perf_counter()

    payload = {"url": body.url}
    data = await _call_firecrawl("map", body.api_key, payload, timeout=60)

    elapsed = round((time.perf_counter() - t0) * 1000)
    result = {
        "success": data.get("success", False),
        "links": data.get("links", []),
        "total": len(data.get("links", [])),
        "elapsed_ms": elapsed,
        "cached": False,
    }
    cache[cache_key] = result
    return result


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again."},
    )

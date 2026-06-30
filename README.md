# 🔥 Firecrawl Web Scraper Dashboard — POC

> A production-ready proof-of-concept that turns any website into clean, structured content using the [Firecrawl API](https://firecrawl.dev).

![Demo](docs/demo-screenshot.png)

## ✨ Features

| Feature | Details |
|---|---|
| **Scrape** | Extract Markdown, HTML, metadata & links from any single URL |
| **Crawl** | Recursively crawl a site up to N pages |
| **Map** | Discover all URLs on a domain (sitemap explorer) |
| **Copy to clipboard** | One-click copy for any output format |
| **Search history** | Last 10 queries saved in localStorage |
| **URL filter** | Filter mapped URLs by keyword |
| **In-memory cache** | 10-min TTL cache on the backend — no redundant API calls |
| **Rate limiting** | Per-IP rate limits via SlowAPI |
| **Dark UI** | Distinctive dark dashboard with orange accent |

## 🏗️ Architecture

```
firecrawl-poc/
├── backend/           # Python / FastAPI
│   ├── main.py        # API routes, caching, rate limiting
│   ├── requirements.txt
│   └── .env.example
└── frontend/          # React + Vite
    ├── src/
    │   ├── App.jsx
    │   ├── components/
    │   │   ├── Header.jsx
    │   │   ├── ApiKeyInput.jsx
    │   │   ├── ScrapeForm.jsx
    │   │   └── ResultPanel.jsx
    │   ├── hooks/useLocalStorage.js
    │   └── utils/api.js
    ├── index.html
    └── vite.config.js
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- A [Firecrawl API key](https://firecrawl.dev) (starts with `fc-`)

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd firecrawl-poc
```

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**  
API docs at: **http://localhost:8000/docs**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 4. Use it

1. Open http://localhost:5173
2. Paste your Firecrawl API key (stored only in your browser)
3. Enter any URL
4. Choose Scrape / Crawl / Map and hit **Run**

---

## 📡 API Reference

### `POST /api/scrape`
```json
{
  "url": "https://example.com",
  "api_key": "fc-xxxx",
  "formats": ["markdown", "html"],
  "only_main_content": true
}
```

### `POST /api/crawl`
```json
{
  "url": "https://example.com",
  "api_key": "fc-xxxx",
  "limit": 10
}
```

### `POST /api/map`
```json
{
  "url": "https://example.com",
  "api_key": "fc-xxxx"
}
```

### `GET /health`
Returns service status.

---

## 🔒 Security Notes

- **API keys are never logged or stored server-side.** They're sent per-request and forwarded to Firecrawl.
- The frontend stores the key in `localStorage` only — it never leaves your browser except to your own backend.
- `.env` is git-ignored. Never commit real keys.

## 🛠️ Tech Stack

**Backend**
- [FastAPI](https://fastapi.tiangolo.com/) — async Python web framework
- [httpx](https://www.python-httpx.org/) — async HTTP client
- [SlowAPI](https://github.com/laurentS/slowapi) — rate limiting
- [cachetools](https://github.com/tkem/cachetools) — in-memory TTL cache
- [Pydantic v2](https://docs.pydantic.dev/) — request validation

**Frontend**
- [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- [react-markdown](https://github.com/remarkjs/react-markdown) — Markdown rendering
- [lucide-react](https://lucide.dev/) — icons
- Custom CSS with design tokens (no UI library dependency)

## 📁 Environment Variables

Copy `backend/.env.example` → `backend/.env`:

```env
HOST=0.0.0.0
PORT=8000
LOG_LEVEL=info
```

## 🐳 Docker (optional)

```bash
# Backend
docker build -t firecrawl-backend ./backend
docker run -p 8000:8000 firecrawl-backend

# Frontend
docker build -t firecrawl-frontend ./frontend
docker run -p 5173:80 firecrawl-frontend
```

## 📄 License

MIT — use freely, attribution appreciated.

---

> **POC Disclaimer:** This is a proof-of-concept for demonstration. For production use, add authentication, a database for history, and environment-specific CORS restrictions.

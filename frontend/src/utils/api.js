// src/utils/api.js

const BASE = '/api'

async function handleResponse(res) {
  const data = await res.json()
  if (!res.ok) {
    const msg = data?.detail || `HTTP ${res.status}`
    throw new Error(msg)
  }
  return data
}

export async function scrapeUrl({ url, apiKey, formats, onlyMainContent }) {
  const res = await fetch(`${BASE}/scrape`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url,
      api_key: apiKey,
      formats: formats || ['markdown', 'html'],
      only_main_content: onlyMainContent ?? true,
    }),
  })
  return handleResponse(res)
}

export async function crawlUrl({ url, apiKey, limit }) {
  const res = await fetch(`${BASE}/crawl`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, api_key: apiKey, limit: limit || 5 }),
  })
  return handleResponse(res)
}

export async function mapUrl({ url, apiKey }) {
  const res = await fetch(`${BASE}/map`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, api_key: apiKey }),
  })
  return handleResponse(res)
}

export async function checkHealth() {
  const res = await fetch('/health')
  return handleResponse(res)
}

// src/App.jsx
import React, { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import ApiKeyInput from './components/ApiKeyInput.jsx'
import ScrapeForm from './components/ScrapeForm.jsx'
import ResultPanel from './components/ResultPanel.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { scrapeUrl, crawlUrl, mapUrl, checkHealth } from './utils/api.js'
import { History, Trash2, Flame } from 'lucide-react'

const MAX_HISTORY = 10

export default function App() {
  const [apiKey, setApiKey]         = useLocalStorage('fc_api_key', '')
  const [history, setHistory]       = useLocalStorage('fc_history', [])
  const [loading, setLoading]       = useState(false)
  const [result, setResult]         = useState(null)
  const [error, setError]           = useState(null)
  const [mode, setMode]             = useState('scrape')
  const [apiStatus, setApiStatus]   = useState('checking')

  useEffect(() => {
    checkHealth()
      .then(() => setApiStatus('ok'))
      .catch(() => setApiStatus('error'))
  }, [])

  async function handleSubmit({ mode: m, url, limit, mainOnly }) {
    setMode(m)
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      let res
      if (m === 'scrape') {
        res = await scrapeUrl({ url, apiKey, onlyMainContent: mainOnly })
      } else if (m === 'crawl') {
        res = await crawlUrl({ url, apiKey, limit })
      } else {
        res = await mapUrl({ url, apiKey })
      }
      setResult(res)

      // Save to history
      setHistory(prev => {
        const entry = { id: Date.now(), url, mode: m, ts: new Date().toISOString() }
        return [entry, ...prev.filter(h => h.url !== url || h.mode !== m)].slice(0, MAX_HISTORY)
      })
    } catch (err) {
      setError(err.message || 'Unknown error. Check console.')
    } finally {
      setLoading(false)
    }
  }

  const apiKeyValid = apiKey.startsWith('fc-') && apiKey.length > 10

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header apiStatus={apiStatus} />

      <main style={{ flex: 1, maxWidth: 1200, margin: '0 auto', width: '100%', padding: '2rem 1.5rem' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem', animation: 'fade-in .4s ease' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '.5rem',
            background: 'var(--accent-lo)', border: '1px solid rgba(249,115,22,0.25)',
            borderRadius: 999, padding: '4px 14px',
            fontSize: '.75rem', fontWeight: 600, color: 'var(--accent)',
            fontFamily: 'var(--font-mono)', marginBottom: '1.25rem',
            letterSpacing: '.04em',
          }}>
            <Flame size={11} /> FIRECRAWL · PROOF OF CONCEPT
          </div>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
            fontWeight: 700,
            letterSpacing: '-.03em',
            lineHeight: 1.1,
            marginBottom: '.75rem',
          }}>
            Turn any website into<br />
            <span style={{ color: 'var(--accent)' }}>clean structured data</span>
          </h1>
          <p style={{ color: 'var(--text-2)', maxWidth: 520, margin: '0 auto', fontSize: '1rem' }}>
            Scrape, crawl, or map any URL using the Firecrawl API. Extract Markdown, HTML, links, and metadata in seconds.
          </p>
        </div>

        {/* 2-col layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* Left: controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* API key card */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.25rem',
            }}>
              <ApiKeyInput value={apiKey} onChange={setApiKey} />
              <ScrapeForm
                onSubmit={handleSubmit}
                loading={loading}
                disabled={!apiKeyValid}
              />
            </div>

            {/* History */}
            {history.length > 0 && (
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '.75rem 1rem',
                  borderBottom: '1px solid var(--border)',
                }}>
                  <span style={{
                    fontSize: '.75rem', fontWeight: 600, color: 'var(--text-3)',
                    fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em',
                    display: 'flex', alignItems: 'center', gap: '.4rem',
                  }}>
                    <History size={12} /> Recent
                  </span>
                  <button
                    onClick={() => setHistory([])}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--text-3)', padding: 2, display: 'flex',
                      transition: 'color .15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                    title="Clear history"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                {history.map(h => (
                  <div
                    key={h.id}
                    style={{
                      padding: '.5rem 1rem',
                      borderBottom: '1px solid var(--border)',
                      cursor: 'pointer',
                      transition: 'background .15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => handleSubmit({ mode: h.mode, url: h.url, limit: 5, mainOnly: true })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      <span style={{
                        fontSize: '.65rem', fontFamily: 'var(--font-mono)',
                        background: 'var(--accent-lo)', color: 'var(--accent)',
                        padding: '1px 6px', borderRadius: 4, fontWeight: 600,
                        textTransform: 'uppercase',
                      }}>{h.mode}</span>
                      <span style={{
                        fontSize: '.78rem', color: 'var(--text-2)',
                        fontFamily: 'var(--font-mono)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        flex: 1,
                      }}>{h.url}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: results */}
          <div style={{ minHeight: 300 }}>
            {!result && !error && !loading && (
              <div style={{
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                height: 300,
                background: 'var(--bg-card)',
                border: '1px dashed var(--border)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--text-3)',
              }}>
                <Flame size={36} style={{ marginBottom: '1rem', opacity: .3 }} />
                <p style={{ fontSize: '.9rem' }}>Results will appear here</p>
                <p style={{ fontSize: '.78rem', marginTop: '.35rem', fontFamily: 'var(--font-mono)' }}>
                  Enter a URL and click Run
                </p>
              </div>
            )}
            {loading && (
              <div style={{
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                height: 300,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--text-3)',
                gap: '1rem',
              }}>
                <div style={{
                  width: 40, height: 40,
                  border: '3px solid var(--border)',
                  borderTop: '3px solid var(--accent)',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }} />
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '.9rem', color: 'var(--text-2)' }}>Crawling the web…</p>
                  <p style={{ fontSize: '.78rem', fontFamily: 'var(--font-mono)', marginTop: '.25rem' }}>This may take a few seconds</p>
                </div>
              </div>
            )}
            <ResultPanel result={result} mode={mode} error={error} />
          </div>
        </div>

        {/* Footer note */}
        <p style={{
          textAlign: 'center', marginTop: '3rem',
          fontSize: '.75rem', color: 'var(--text-3)',
          fontFamily: 'var(--font-mono)',
        }}>
          Built with Firecrawl API · FastAPI · React · This is a POC / demo project
        </p>
      </main>
    </div>
  )
}

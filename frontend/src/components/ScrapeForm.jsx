// src/components/ScrapeForm.jsx
import React, { useState } from 'react'
import { Globe, Layers, Map, Loader2, Zap } from 'lucide-react'

const MODES = [
  { id: 'scrape', label: 'Scrape', icon: Globe, desc: 'Extract content from a single URL' },
  { id: 'crawl', label: 'Crawl', icon: Layers, desc: 'Crawl multiple pages from a domain' },
  { id: 'map',   label: 'Map',   icon: Map,    desc: 'Discover all URLs on a site' },
]

export default function ScrapeForm({ onSubmit, loading, disabled }) {
  const [mode, setMode]       = useState('scrape')
  const [url, setUrl]         = useState('')
  const [limit, setLimit]     = useState(5)
  const [mainOnly, setMainOnly] = useState(true)

  function handleSubmit(e) {
    e.preventDefault()
    if (!url.trim()) return
    onSubmit({ mode, url: url.trim(), limit, mainOnly })
  }

  const urlValid = url.startsWith('http://') || url.startsWith('https://')

  return (
    <form onSubmit={handleSubmit}>
      {/* Mode tabs */}
      <div style={{
        display: 'flex', gap: '.5rem',
        marginBottom: '1.25rem',
        background: 'var(--bg)',
        padding: 4, borderRadius: 10,
        border: '1px solid var(--border)',
      }}>
        {MODES.map(m => {
          const Icon = m.icon
          const active = mode === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              title={m.desc}
              style={{
                flex: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.4rem',
                padding: '.5rem .75rem',
                borderRadius: 7,
                border: 'none',
                cursor: 'pointer',
                fontWeight: active ? 600 : 400,
                fontSize: '.85rem',
                background: active ? 'var(--accent)' : 'transparent',
                color: active ? '#fff' : 'var(--text-2)',
                transition: 'all .18s',
              }}
            >
              <Icon size={14} />
              {m.label}
            </button>
          )
        })}
      </div>

      {/* URL input */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{
          display: 'block',
          fontSize: '.78rem', fontWeight: 600,
          color: 'var(--text-3)',
          textTransform: 'uppercase', letterSpacing: '.06em',
          marginBottom: '.5rem',
          fontFamily: 'var(--font-mono)',
        }}>
          Target URL
        </label>
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="https://example.com"
          required
          style={{
            width: '100%',
            background: 'var(--bg)',
            border: `1px solid ${url && !urlValid ? 'var(--red)' : 'var(--border)'}`,
            borderRadius: 'var(--radius)',
            color: 'var(--text-1)',
            fontFamily: 'var(--font-mono)',
            fontSize: '.9rem',
            padding: '.65rem .9rem',
            outline: 'none',
            transition: 'border-color .2s',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = url && !urlValid ? 'var(--red)' : 'var(--border)'}
        />
      </div>

      {/* Mode-specific options */}
      {mode === 'crawl' && (
        <div style={{ marginBottom: '1rem' }}>
          <label style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: '.78rem', fontWeight: 600, color: 'var(--text-3)',
            textTransform: 'uppercase', letterSpacing: '.06em',
            marginBottom: '.5rem', fontFamily: 'var(--font-mono)',
          }}>
            <span>Page limit</span>
            <span style={{ color: 'var(--accent)' }}>{limit}</span>
          </label>
          <input
            type="range" min={1} max={25} value={limit}
            onChange={e => setLimit(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.72rem', color: 'var(--text-3)', marginTop: 2 }}>
            <span>1</span><span>25 pages</span>
          </div>
        </div>
      )}

      {mode === 'scrape' && (
        <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '.6rem' }}>
          <input
            id="main-only"
            type="checkbox"
            checked={mainOnly}
            onChange={e => setMainOnly(e.target.checked)}
            style={{ accentColor: 'var(--accent)', width: 15, height: 15 }}
          />
          <label htmlFor="main-only" style={{ fontSize: '.84rem', color: 'var(--text-2)', cursor: 'pointer' }}>
            Extract main content only (removes nav, footer, ads)
          </label>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || disabled || !urlValid}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.6rem',
          padding: '.75rem',
          borderRadius: 'var(--radius)',
          border: 'none',
          background: loading || disabled || !urlValid
            ? 'var(--border)' : 'linear-gradient(135deg, #f97316, #ea580c)',
          color: loading || disabled || !urlValid ? 'var(--text-3)' : '#fff',
          fontWeight: 600,
          fontSize: '.92rem',
          cursor: loading || disabled || !urlValid ? 'not-allowed' : 'pointer',
          transition: 'all .2s',
          boxShadow: loading || disabled || !urlValid ? 'none' : 'var(--glow)',
          animation: loading ? 'none' : 'pulse-glow 3s ease-in-out infinite',
        }}
      >
        {loading
          ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Processing…</>
          : <><Zap size={16} /> Run {MODES.find(m => m.id === mode)?.label}</>
        }
      </button>

      {disabled && (
        <p style={{ fontSize: '.78rem', color: 'var(--yellow)', marginTop: '.5rem', textAlign: 'center' }}>
          Enter your Firecrawl API key above to get started
        </p>
      )}
    </form>
  )
}

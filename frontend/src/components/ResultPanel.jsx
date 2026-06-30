// src/components/ResultPanel.jsx
import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { FileText, Code2, Image, Link2, Clock, Database, Copy, Check, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react'

const TABS = [
  { id: 'markdown', label: 'Markdown', icon: FileText },
  { id: 'metadata', label: 'Metadata', icon: Database },
  { id: 'html',     label: 'HTML',     icon: Code2 },
  { id: 'links',    label: 'Links',    icon: Link2 },
]

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} style={{
      display: 'flex', alignItems: 'center', gap: '.3rem',
      background: 'var(--bg-hover)', border: '1px solid var(--border)',
      borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
      fontSize: '.75rem', color: copied ? 'var(--green)' : 'var(--text-2)',
      transition: 'all .15s',
    }}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}

function MetaRow({ label, value }) {
  if (!value) return null
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '140px 1fr',
      gap: '1rem', padding: '.5rem 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <span style={{ fontSize: '.78rem', color: 'var(--text-3)', fontFamily: 'var(--font-mono)', paddingTop: 1 }}>{label}</span>
      <span style={{ fontSize: '.85rem', color: 'var(--text-1)', wordBreak: 'break-word' }}>{String(value)}</span>
    </div>
  )
}

function ScrapeResult({ data }) {
  const [tab, setTab] = useState('markdown')
  const d = data.data || {}
  const meta = d.metadata || {}
  const links = d.links || []

  const tabs = TABS.filter(t => {
    if (t.id === 'markdown') return !!d.markdown
    if (t.id === 'html')     return !!d.html
    if (t.id === 'links')    return links.length > 0
    return true
  })

  return (
    <div>
      {/* Stats bar */}
      <div style={{
        display: 'flex', gap: '1.5rem', flexWrap: 'wrap',
        padding: '.75rem 1rem',
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        fontSize: '.78rem', color: 'var(--text-3)',
        fontFamily: 'var(--font-mono)',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '.35rem' }}>
          <Clock size={12} /> {data.elapsed_ms}ms
        </span>
        {d.markdown && (
          <span>{d.markdown.length.toLocaleString()} chars</span>
        )}
        {links.length > 0 && <span>{links.length} links</span>}
        {data.cached && <span style={{ color: 'var(--blue)' }}>● cached</span>}
        {meta.statusCode && <span>HTTP {meta.statusCode}</span>}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', gap: 0 }}>
        {tabs.map(t => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              display: 'flex', alignItems: 'center', gap: '.35rem',
              padding: '.6rem 1rem',
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '.82rem',
              color: active ? 'var(--accent)' : 'var(--text-3)',
              borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
              fontWeight: active ? 600 : 400,
              transition: 'all .15s',
              marginBottom: -1,
            }}>
              <Icon size={13} /> {t.label}
            </button>
          )
        })}
        <div style={{ marginLeft: 'auto', padding: '.5rem .75rem' }}>
          <CopyButton text={
            tab === 'markdown' ? d.markdown
            : tab === 'html'   ? d.html
            : tab === 'links'  ? links.join('\n')
            : JSON.stringify(meta, null, 2)
          } />
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '1.25rem', overflowY: 'auto', maxHeight: '55vh' }}>
        {tab === 'markdown' && d.markdown && (
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{d.markdown}</ReactMarkdown>
          </div>
        )}
        {tab === 'html' && d.html && (
          <pre style={{
            background: '#0d1117', borderRadius: 8, padding: '1rem',
            overflow: 'auto', fontSize: '.78rem',
            color: 'var(--text-2)', fontFamily: 'var(--font-mono)',
            lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>
            {d.html}
          </pre>
        )}
        {tab === 'metadata' && (
          <div>
            <MetaRow label="title"       value={meta.title} />
            <MetaRow label="description" value={meta.description} />
            <MetaRow label="og:title"    value={meta.ogTitle} />
            <MetaRow label="og:image"    value={meta.ogImage} />
            <MetaRow label="language"    value={meta.language} />
            <MetaRow label="statusCode"  value={meta.statusCode} />
            <MetaRow label="sourceURL"   value={meta.sourceURL} />
          </div>
        )}
        {tab === 'links' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.3rem' }}>
            {links.map((link, i) => (
              <a key={i} href={link} target="_blank" rel="noopener noreferrer" style={{
                display: 'flex', alignItems: 'center', gap: '.4rem',
                color: 'var(--accent)', textDecoration: 'none',
                fontSize: '.82rem', fontFamily: 'var(--font-mono)',
                padding: '.3rem .5rem', borderRadius: 4,
                transition: 'background .15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-lo)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <ExternalLink size={11} />{link}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function CrawlResult({ data }) {
  const [open, setOpen] = useState(0)
  const pages = data.data || []
  return (
    <div>
      <div style={{
        padding: '.75rem 1rem',
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', gap: '1.5rem',
        fontSize: '.78rem', color: 'var(--text-3)', fontFamily: 'var(--font-mono)',
      }}>
        <span><Clock size={12} style={{ verticalAlign: 'middle' }} /> {data.elapsed_ms}ms</span>
        <span>{data.total} pages crawled</span>
        {data.cached && <span style={{ color: 'var(--blue)' }}>● cached</span>}
      </div>
      <div style={{ overflowY: 'auto', maxHeight: '55vh' }}>
        {pages.map((page, i) => {
          const meta = page.metadata || {}
          const isOpen = open === i
          return (
            <div key={i} style={{ borderBottom: '1px solid var(--border)' }}>
              <button onClick={() => setOpen(isOpen ? -1 : i)} style={{
                width: '100%', textAlign: 'left',
                display: 'flex', alignItems: 'center', gap: '.6rem',
                padding: '.75rem 1rem',
                background: isOpen ? 'var(--bg-hover)' : 'none',
                border: 'none', cursor: 'pointer',
                transition: 'background .15s',
              }}>
                {isOpen ? <ChevronDown size={14} color="var(--accent)" /> : <ChevronRight size={14} color="var(--text-3)" />}
                <span style={{ fontSize: '.82rem', fontFamily: 'var(--font-mono)', color: 'var(--text-2)', flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {meta.sourceURL || `Page ${i + 1}`}
                </span>
                {meta.title && (
                  <span style={{ fontSize: '.75rem', color: 'var(--text-3)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {meta.title}
                  </span>
                )}
              </button>
              {isOpen && page.markdown && (
                <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border)' }}>
                  <div className="markdown-body" style={{ fontSize: '.85rem' }}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {page.markdown.slice(0, 3000) + (page.markdown.length > 3000 ? '\n\n*[truncated for display…]*' : '')}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MapResult({ data }) {
  const links = data.links || []
  const [search, setSearch] = useState('')
  const filtered = links.filter(l => l.toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <div style={{
        padding: '.75rem 1rem',
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: '1.5rem',
        flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '.78rem', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
          <span><Clock size={12} style={{ verticalAlign: 'middle' }} /> {data.elapsed_ms}ms</span>
          <span>{data.total} URLs found</span>
          {data.cached && <span style={{ color: 'var(--blue)' }}>● cached</span>}
        </div>
        <input
          type="text"
          placeholder="Filter URLs…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            marginLeft: 'auto',
            background: 'var(--bg-hover)', border: '1px solid var(--border)',
            borderRadius: 6, padding: '4px 10px',
            color: 'var(--text-1)', fontFamily: 'var(--font-mono)', fontSize: '.8rem',
            outline: 'none', width: 220,
          }}
        />
        <CopyButton text={links.join('\n')} />
      </div>
      <div style={{ overflowY: 'auto', maxHeight: '55vh', padding: '.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '.25rem' }}>
        {filtered.map((link, i) => (
          <a key={i} href={link} target="_blank" rel="noopener noreferrer" style={{
            display: 'flex', alignItems: 'center', gap: '.4rem',
            color: i % 2 === 0 ? 'var(--accent)' : 'var(--blue)',
            textDecoration: 'none', fontSize: '.8rem',
            fontFamily: 'var(--font-mono)',
            padding: '3px 6px', borderRadius: 4,
            transition: 'background .15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <ExternalLink size={10} />{link}
          </a>
        ))}
        {filtered.length === 0 && (
          <p style={{ color: 'var(--text-3)', fontSize: '.85rem' }}>No URLs match your filter.</p>
        )}
      </div>
    </div>
  )
}

export default function ResultPanel({ result, mode, error }) {
  if (error) {
    return (
      <div style={{
        background: 'rgba(239,68,68,0.08)',
        border: '1px solid rgba(239,68,68,0.3)',
        borderRadius: 'var(--radius)',
        padding: '1.25rem',
        animation: 'slide-up .25s ease',
      }}>
        <p style={{ color: 'var(--red)', fontWeight: 600, marginBottom: '.35rem' }}>Error</p>
        <p style={{ color: 'var(--text-2)', fontSize: '.88rem', fontFamily: 'var(--font-mono)' }}>{error}</p>
      </div>
    )
  }

  if (!result) return null

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      animation: 'slide-up .25s ease',
      boxShadow: 'var(--shadow)',
    }}>
      {mode === 'scrape' && <ScrapeResult data={result} />}
      {mode === 'crawl'  && <CrawlResult  data={result} />}
      {mode === 'map'    && <MapResult    data={result} />}
    </div>
  )
}

// src/components/Header.jsx
import React from 'react'
import { Flame, Github } from 'lucide-react'

export default function Header({ apiStatus }) {
  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      background: 'rgba(10,12,16,0.8)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0 1.5rem',
        height: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
          <div style={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, #f97316, #ea580c)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 14px rgba(249,115,22,0.4)',
          }}>
            <Flame size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-.01em' }}>
            Firecrawl<span style={{ color: 'var(--accent)' }}>·POC</span>
          </span>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* API status dot */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: apiStatus === 'ok' ? 'var(--green)'
                        : apiStatus === 'error' ? 'var(--red)'
                        : 'var(--yellow)',
              boxShadow: apiStatus === 'ok' ? '0 0 6px var(--green)' : 'none',
              display: 'inline-block',
            }} />
            <span style={{ fontSize: '.78rem', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
              {apiStatus === 'ok' ? 'API online' : apiStatus === 'error' ? 'API offline' : 'checking…'}
            </span>
          </div>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', gap: '.4rem',
              color: 'var(--text-2)',
              textDecoration: 'none',
              fontSize: '.82rem',
              padding: '6px 12px',
              border: '1px solid var(--border)',
              borderRadius: 6,
              transition: 'border-color .2s, color .2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text-1)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)' }}
          >
            <Github size={14} />
            View on GitHub
          </a>
        </div>
      </div>
    </header>
  )
}

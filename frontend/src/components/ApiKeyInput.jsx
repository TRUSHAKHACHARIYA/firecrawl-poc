// src/components/ApiKeyInput.jsx
import React, { useState } from 'react'
import { Key, Eye, EyeOff, CheckCircle } from 'lucide-react'

export default function ApiKeyInput({ value, onChange }) {
  const [show, setShow] = useState(false)
  const valid = value.startsWith('fc-') && value.length > 10

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <label style={{
        display: 'flex', alignItems: 'center', gap: '.4rem',
        fontSize: '.78rem', fontWeight: 600,
        color: 'var(--text-3)',
        textTransform: 'uppercase', letterSpacing: '.06em',
        marginBottom: '.5rem',
        fontFamily: 'var(--font-mono)',
      }}>
        <Key size={12} />
        Firecrawl API Key
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="fc-••••••••••••••••••••••••"
          spellCheck={false}
          style={{
            width: '100%',
            background: 'var(--bg)',
            border: `1px solid ${valid ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
            borderRadius: 'var(--radius)',
            color: 'var(--text-1)',
            fontFamily: 'var(--font-mono)',
            fontSize: '.88rem',
            padding: '.6rem 2.6rem .6rem .9rem',
            outline: 'none',
            transition: 'border-color .2s',
          }}
          onFocus={e => { if (!valid) e.target.style.borderColor = 'var(--accent)' }}
          onBlur={e => { if (!valid) e.target.style.borderColor = 'var(--border)' }}
        />
        <button
          onClick={() => setShow(s => !s)}
          style={{
            position: 'absolute', right: '.7rem', top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-3)', padding: 2, display: 'flex',
          }}
          aria-label={show ? 'Hide key' : 'Show key'}
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {value && !valid && (
        <p style={{ fontSize: '.75rem', color: 'var(--yellow)', marginTop: '.35rem' }}>
          Key should start with <code style={{ fontFamily: 'var(--font-mono)' }}>fc-</code>
        </p>
      )}
      {valid && (
        <p style={{ fontSize: '.75rem', color: 'var(--green)', marginTop: '.35rem', display: 'flex', alignItems: 'center', gap: '.3rem' }}>
          <CheckCircle size={12} /> API key looks good — stored locally in your browser only.
        </p>
      )}
    </div>
  )
}

import { useState, useCallback } from 'react'
import { API_URL } from '../util/config'

/**
 * Self-hosted "select all images with X" challenge — the reCAPTCHA-style image
 * grid, verified server-side (see backend imageCaptchaService). Works on any
 * network with no Google dependency. Flow: checkbox → image grid → green check.
 *
 *   onVerified(token)  called with the one-time pass token to send at login
 *   onReset()          called when the solved state is cleared (re-verify needed)
 *   onError()          called if the challenge endpoint is unreachable
 */
export default function ImageCaptcha({ onVerified, onReset, onError }) {
  const base = `${API_URL || ''}/api/auth/image-captcha`
  const [status, setStatus] = useState('idle') // idle | loading | challenge | verifying | done
  const [challenge, setChallenge] = useState(null)
  const [selected, setSelected] = useState(() => new Set())
  const [message, setMessage] = useState('')

  const loadChallenge = useCallback(async () => {
    setStatus('loading'); setMessage(''); setSelected(new Set())
    try {
      const res = await fetch(base, { credentials: 'include' })
      if (!res.ok) throw new Error('load failed')
      const data = await res.json()
      setChallenge(data)
      setStatus('challenge')
    } catch {
      setStatus('idle')
      onError?.()
    }
  }, [base, onError])

  const toggle = (i) => {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  }

  const verify = async () => {
    if (!challenge) return
    setStatus('verifying'); setMessage('')
    try {
      const res = await fetch(`${base}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: challenge.id, selected: [...selected] }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.ok && data.token) {
        setStatus('done')
        onVerified?.(data.token)
      } else {
        setMessage('Please try again.')
        await loadChallenge() // fresh grid, like the real challenge
      }
    } catch {
      setStatus('idle')
      onError?.()
    }
  }

  const reset = () => {
    setStatus('idle'); setChallenge(null); setSelected(new Set()); setMessage('')
    onReset?.()
  }

  // ---- reCAPTCHA-style checkbox row ----
  const checkbox = (
    <div
      role="checkbox"
      aria-checked={status === 'done'}
      tabIndex={0}
      onClick={() => { if (status === 'idle') loadChallenge(); else if (status === 'done') reset() }}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && (status === 'idle' || status === 'done')) { e.preventDefault(); status === 'idle' ? loadChallenge() : reset() } }}
      style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        width: '300px', maxWidth: '100%', height: '74px', padding: '0 13px',
        background: '#f9f9f9', border: '1px solid #d3d3d3', borderRadius: '3px',
        boxShadow: '0 0 4px rgba(0,0,0,0.08)',
        cursor: status === 'idle' || status === 'done' ? 'pointer' : 'default',
        userSelect: 'none', boxSizing: 'border-box',
      }}
    >
      <div style={{
        width: '28px', height: '28px', flexShrink: 0, borderRadius: '2px',
        background: '#fff', border: '2px solid #c1c1c1',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {(status === 'loading' || status === 'verifying') && (
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%',
            border: '3px solid #cfcfcf', borderTopColor: '#4285f4',
            animation: 'lc-icap-spin 0.7s linear infinite',
          }} />
        )}
        {status === 'done' && (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4.5 12.5l4.5 4.5L19.5 7" stroke="#1e8e3e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span style={{ fontSize: '14px', color: '#3c4043', fontFamily: 'Roboto, Arial, sans-serif' }}>
        I&apos;m not a robot
      </span>
      <div style={{ marginLeft: 'auto', textAlign: 'center', lineHeight: 1.1 }}>
        <svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
          <path d="M24 8 V3 L16 9 l8 6 V10 a14 14 0 0 1 13 9 l4-1A18 18 0 0 0 24 8z" fill="#1c3aa9" />
          <path d="M24 40 v5 l8-6-8-6v5a14 14 0 0 1-13-9l-4 1A18 18 0 0 0 24 40z" fill="#4285f4" />
          <circle cx="24" cy="24" r="6" fill="none" stroke="#1c3aa9" strokeWidth="2.5" />
        </svg>
        <div style={{ fontSize: '10px', color: '#9aa0a6', fontFamily: 'Roboto, Arial, sans-serif' }}>reCAPTCHA</div>
        <div style={{ fontSize: '8px', color: '#bdc1c6', fontFamily: 'Roboto, Arial, sans-serif' }}>Privacy&nbsp;·&nbsp;Terms</div>
      </div>
    </div>
  )

  // ---- challenge panel (floats above the checkbox) ----
  const showPanel = (status === 'challenge' || status === 'verifying') && challenge
  const panel = showPanel && (
    <div style={{
      position: 'absolute', bottom: '82px', left: 0, zIndex: 50,
      width: '300px', maxWidth: '100%', background: '#fff',
      border: '1px solid #ccc', borderRadius: '3px',
      boxShadow: '0 2px 14px rgba(0,0,0,0.3)', overflow: 'hidden',
      fontFamily: 'Roboto, Arial, sans-serif',
    }}>
      <div style={{ background: '#4285f4', color: '#fff', padding: '12px 14px' }}>
        <div style={{ fontSize: '13px', opacity: 0.95 }}>Select all images with</div>
        <div style={{ fontSize: '20px', fontWeight: 700, textTransform: 'capitalize' }}>
          {challenge.category}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px', background: '#fff', padding: '3px' }}>
        {challenge.tiles.map((emoji, i) => {
          const on = selected.has(i)
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              disabled={status === 'verifying'}
              style={{
                position: 'relative', aspectRatio: '1 / 1', width: '100%',
                border: 'none', cursor: 'pointer', fontSize: '38px', lineHeight: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: ['#eef3fb', '#f6f8fc', '#e9eef7'][i % 3],
                transition: 'transform 0.08s ease',
                transform: on ? 'scale(0.86)' : 'scale(1)',
              }}
            >
              <span aria-hidden="true">{emoji}</span>
              {on && (
                <span style={{
                  position: 'absolute', top: '6px', left: '6px',
                  width: '22px', height: '22px', borderRadius: '50%',
                  background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4.5 12.5l4.5 4.5L19.5 7" stroke="#1a73e8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderTop: '1px solid #eee' }}>
        <button type="button" onClick={loadChallenge} title="Get a new challenge"
          style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px', color: '#5f6368', lineHeight: 1 }}>
          ⟳
        </button>
        <span style={{ fontSize: '12px', color: '#d93025', minHeight: '16px' }}>{message}</span>
        <button type="button" onClick={verify} disabled={status === 'verifying' || selected.size === 0}
          style={{
            background: selected.size === 0 ? '#9ec3f7' : '#1a73e8', color: '#fff', border: 'none',
            borderRadius: '4px', padding: '7px 18px', fontSize: '13px', fontWeight: 600,
            cursor: status === 'verifying' || selected.size === 0 ? 'default' : 'pointer',
          }}>
          {status === 'verifying' ? 'Checking…' : 'Verify'}
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {panel}
      {checkbox}
      <style>{`@keyframes lc-icap-spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setLoading(false)
    if (!error) setSent(true)
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  const s: Record<string, React.CSSProperties> = {
    page:  { minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: 'IBM Plex Sans, sans-serif' },
    card:  { background: '#111', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '48px', width: '100%', maxWidth: '420px' },
    logo:  { fontWeight: 700, fontSize: '15px', color: '#fff', marginBottom: '32px', display: 'block' },
    h1:    { fontSize: '24px', fontWeight: 600, color: '#fff', marginBottom: '8px' },
    sub:   { fontSize: '14px', color: '#666', marginBottom: '32px', lineHeight: 1.5 },
    label: { fontSize: '12px', color: '#888', fontFamily: 'IBM Plex Mono', letterSpacing: '0.08em', display: 'block', marginBottom: '8px' },
    input: { width: '100%', padding: '12px 16px', background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '14px', marginBottom: '12px', outline: 'none' },
    btn:   { width: '100%', padding: '13px', background: '#FF4500', color: '#fff', border: 'none', borderRadius: '9999px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' },
    divider: { display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' },
    divLine: { flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' },
    divText: { fontSize: '12px', color: '#444', fontFamily: 'IBM Plex Mono' },
    gBtn:  { width: '100%', padding: '13px', background: 'none', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '9999px', color: '#ccc', fontSize: '14px', cursor: 'pointer' },
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <span style={s.logo}>Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor</span>
        {sent ? (
          <>
            <h1 style={s.h1}>Revisá tu email</h1>
            <p style={s.sub}>Te mandamos un link mágico a <strong style={{ color: '#fff' }}>{email}</strong>. Hacé click en el link para entrar.</p>
          </>
        ) : (
          <>
            <h1 style={s.h1}>Crear cuenta</h1>
            <p style={s.sub}>Gratis. Sin tarjeta de crédito.</p>
            <form onSubmit={handleMagicLink}>
              <label style={s.label}>EMAIL</label>
              <input style={s.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vos@ejemplo.com" required />
              <button style={{ ...s.btn, opacity: loading ? 0.6 : 1 }} disabled={loading}>
                {loading ? 'Enviando...' : 'Continuar con email →'}
              </button>
            </form>
            <div style={s.divider}>
              <div style={s.divLine} /><span style={s.divText}>o</span><div style={s.divLine} />
            </div>
            <button style={s.gBtn} onClick={handleGoogle}>
              Continuar con Google
            </button>
          </>
        )}
      </div>
    </div>
  )
}

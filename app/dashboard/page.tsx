import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Analysis } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: analyses } = await supabase
    .from('analyses')
    .select('id, title, status, created_at, screenshot_urls')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const s: Record<string, React.CSSProperties> = {
    page:    { minHeight: '100vh', background: '#F6F7F8', fontFamily: 'IBM Plex Sans, sans-serif' },
    nav:     { background: '#fff', borderBottom: '1px solid #DAE0E6', padding: '0 48px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    logo:    { fontWeight: 700, fontSize: '15px', color: '#1A1A1B' },
    main:    { maxWidth: '900px', margin: '0 auto', padding: '48px 24px' },
    header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' },
    h1:      { fontSize: '24px', fontWeight: 600, color: '#1A1A1B' },
    newBtn:  { background: '#FF4500', color: '#fff', padding: '10px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: 500, textDecoration: 'none' },
    grid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
    card:    { background: '#fff', border: '1px solid #DAE0E6', borderRadius: '12px', padding: '20px', transition: 'border-color 0.2s', textDecoration: 'none', color: 'inherit', display: 'block' },
    imgs:    { display: 'flex', gap: '4px', marginBottom: '14px' },
    imgBox:  { width: '36px', height: '36px', background: '#EDEFF1', borderRadius: '6px', flexShrink: 0 },
    title:   { fontSize: '14px', fontWeight: 600, color: '#1A1A1B', marginBottom: '6px' },
    meta:    { fontSize: '12px', color: '#5F6062', fontFamily: 'IBM Plex Mono' },
    empty:   { textAlign: 'center', padding: '80px 24px', color: '#5F6062' },
  }

  const statusColor: Record<string, string> = {
    complete: '#30D158', processing: '#FF9500', pending: '#888', error: '#FF3B30'
  }

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <span style={s.logo}>Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor</span>
        <span style={{ fontSize: '13px', color: '#5F6062' }}>{user.email}</span>
      </nav>
      <main style={s.main}>
        <div style={s.header}>
          <h1 style={s.h1}>Mis auditorías</h1>
          <Link href="/analyze" style={s.newBtn}>+ Nueva auditoría</Link>
        </div>

        {!analyses?.length ? (
          <div style={s.empty}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>🔬</div>
            <p style={{ fontSize: '16px', fontWeight: 500, color: '#1A1A1B', marginBottom: '8px' }}>Todavía no tenés auditorías</p>
            <p style={{ fontSize: '14px', marginBottom: '24px' }}>Subí screenshots de cualquier producto y Claude extrae su ADN de diseño.</p>
            <Link href="/analyze" style={{ background: '#FF4500', color: '#fff', padding: '10px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: 500 }}>
              Crear primera auditoría →
            </Link>
          </div>
        ) : (
          <div style={s.grid}>
            {analyses.map((a: Analysis) => (
              <Link key={a.id} href={`/analyze/${a.id}`} style={s.card}>
                <div style={s.imgs}>
                  {(a.screenshot_urls || []).slice(0, 4).map((_, i) => (
                    <div key={i} style={s.imgBox} />
                  ))}
                  {(a.screenshot_urls?.length || 0) > 4 && (
                    <div style={{ ...s.imgBox, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#5F6062' }}>
                      +{(a.screenshot_urls?.length || 0) - 4}
                    </div>
                  )}
                </div>
                <div style={s.title}>{a.title}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={s.meta}>{new Date(a.created_at).toLocaleDateString('es')}</span>
                  <span style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono', color: statusColor[a.status] || '#888' }}>
                    ● {a.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Analysis, Issue, ColorToken, TypographyToken, SpacingToken } from '@/lib/types'
import Link from 'next/link'

export default async function AnalysisResultPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: analysis } = await supabase
    .from('analyses')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!analysis) notFound()

  const a = analysis as Analysis
  const result = a.result

  const sevColor: Record<string, string> = {
    critical: '#FF3B30', warning: '#FF9500', info: '#0A84FF'
  }

  if (a.status === 'processing' || a.status === 'pending') {
    return (
      <div style={{ minHeight: '100vh', background: '#F6F7F8', fontFamily: 'IBM Plex Sans, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
        <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#1A1A1B', marginBottom: '8px' }}>Analizando...</h2>
        <p style={{ fontSize: '14px', color: '#5F6062', marginBottom: '24px' }}>Claude está extrayendo el ADN de diseño. Esto puede tomar 30–60 segundos.</p>
        <meta httpEquiv="refresh" content="5" />
        <Link href="/dashboard" style={{ fontSize: '13px', color: '#5F6062' }}>← Volver al dashboard</Link>
      </div>
    )
  }

  if (a.status === 'error' || !result) {
    return (
      <div style={{ minHeight: '100vh', background: '#F6F7F8', fontFamily: 'IBM Plex Sans, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '40px', marginBottom: '16px' }}>⚠️</div>
        <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#1A1A1B', marginBottom: '8px' }}>Error en el análisis</h2>
        <p style={{ fontSize: '14px', color: '#5F6062', marginBottom: '24px' }}>Algo salió mal. Por favor intentá de nuevo.</p>
        <Link href="/analyze" style={{ background: '#FF4500', color: '#fff', padding: '10px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: 500 }}>
          Intentar de nuevo
        </Link>
      </div>
    )
  }

  const criticalCount = result.issues?.filter((i: Issue) => i.severity === 'critical').length || 0
  const warningCount  = result.issues?.filter((i: Issue) => i.severity === 'warning').length || 0
  const infoCount     = result.issues?.filter((i: Issue) => i.severity === 'info').length || 0

  return (
    <div style={{ minHeight: '100vh', background: '#080808', color: '#F0EDE8', fontFamily: 'IBM Plex Sans, sans-serif' }}>

      {/* Nav */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(8,8,8,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 48px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, fontSize: '14px' }}>Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor</span>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <a href="#colors" style={{ fontSize: '12px', color: '#666', textDecoration: 'none' }}>Colores</a>
          <a href="#type"   style={{ fontSize: '12px', color: '#666', textDecoration: 'none' }}>Tipografía</a>
          <a href="#spacing" style={{ fontSize: '12px', color: '#666', textDecoration: 'none' }}>Spacing</a>
          <a href="#issues" style={{ fontSize: '12px', color: '#666', textDecoration: 'none' }}>Issues</a>
          <a href="#tokens" style={{ fontSize: '12px', color: '#666', textDecoration: 'none' }}>Tokens</a>
          <Link href="/dashboard" style={{ fontSize: '12px', color: '#666' }}>← Dashboard</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '80px 48px 60px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#FF4500', letterSpacing: '0.15em', marginBottom: '16px' }}>DESIGN DNA AUDIT</div>
        <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 0.95, marginBottom: '16px' }}>{a.title}</h1>
        <p style={{ fontSize: '14px', color: '#666', marginBottom: '40px', fontFamily: 'IBM Plex Mono' }}>
          {a.screenshot_urls.length} screenshots · {result.colors?.length || 0} tokens de color · {result.issues?.length || 0} issues detectados · {new Date(a.created_at).toLocaleDateString('es')}
        </p>

        {/* Compliance summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', maxWidth: '700px' }}>
          <div style={{ background: '#111', border: '1px solid rgba(255,59,48,0.3)', borderRadius: '12px', padding: '16px 20px' }}>
            <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#666', letterSpacing: '0.1em', marginBottom: '8px' }}>CRÍTICOS</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#FF3B30' }}>{criticalCount}</div>
          </div>
          <div style={{ background: '#111', border: '1px solid rgba(255,149,0,0.3)', borderRadius: '12px', padding: '16px 20px' }}>
            <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#666', letterSpacing: '0.1em', marginBottom: '8px' }}>ADVERTENCIAS</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#FF9500' }}>{warningCount}</div>
          </div>
          <div style={{ background: '#111', border: '1px solid rgba(10,132,255,0.3)', borderRadius: '12px', padding: '16px 20px' }}>
            <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#666', letterSpacing: '0.1em', marginBottom: '8px' }}>INFO</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#0A84FF' }}>{infoCount}</div>
          </div>
        </div>
      </section>

      {/* Colors */}
      <section id="colors" style={{ padding: '80px 48px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#FF4500', letterSpacing: '0.18em', marginBottom: '12px' }}>PALETA DE COLORES</div>
        <h2 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '40px' }}>{result.colors?.length || 0} colores detectados</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px' }}>
          {result.colors?.map((c: ColorToken, i: number) => (
            <div key={i} style={{ background: '#111', border: `1px solid rgba(255,255,255,0.07)`, borderRadius: '14px', overflow: 'hidden' }}>
              <div style={{ height: '72px', background: c.value }} />
              <div style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: '12px', fontWeight: 500, color: '#F0EDE8', marginBottom: '3px' }}>{c.semantic_name}</div>
                <div style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono', color: '#666', marginBottom: '6px' }}>{c.value}</div>
                {c.flag && c.flag !== 'ok' && (
                  <span style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', padding: '2px 7px', borderRadius: '10px', background: c.flag === 'critical' ? 'rgba(255,59,48,0.12)' : 'rgba(255,149,0,0.12)', color: c.flag === 'critical' ? '#FF3B30' : '#FF9500' }}>
                    {c.flag === 'critical' ? '🚫' : '⚠'} {c.flag_reason}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section id="type" style={{ padding: '80px 48px', borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0D0D0D' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#FF4500', letterSpacing: '0.18em', marginBottom: '12px' }}>ESCALA TIPOGRÁFICA</div>
        <h2 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '40px' }}>Jerarquía visual</h2>
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 60px 70px 70px 90px', padding: '10px 20px', background: '#1A1A1A', borderBottom: '1px solid rgba(255,255,255,0.07)', fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#666', letterSpacing: '0.08em', gap: '0' }}>
            <span>TOKEN</span><span>MUESTRA</span><span>SIZE</span><span>WEIGHT</span><span>LINE-H</span><span>WCAG</span>
          </div>
          {result.typography?.map((t: TypographyToken, i: number) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 60px 70px 70px 90px', padding: '16px 20px', borderBottom: i < (result.typography.length - 1) ? '1px solid rgba(255,255,255,0.06)' : 'none', alignItems: 'center', background: t.wcag_status === 'fail' ? 'rgba(255,59,48,0.03)' : t.wcag_status === 'warn' ? 'rgba(255,149,0,0.03)' : 'transparent' }}>
              <span style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono', color: '#666' }}>{t.token}</span>
              <span style={{ fontSize: parseInt(t.size) > 20 ? '22px' : parseInt(t.size) > 16 ? '17px' : '14px', fontWeight: parseInt(t.weight) >= 600 ? 700 : 400, color: '#fff', lineHeight: 1 }}>
                Aa — {t.token}
              </span>
              <span style={{ fontSize: '12px', fontFamily: 'IBM Plex Mono', color: '#666' }}>{t.size}</span>
              <span style={{ fontSize: '12px', fontFamily: 'IBM Plex Mono', color: '#666' }}>{t.weight}</span>
              <span style={{ fontSize: '12px', fontFamily: 'IBM Plex Mono', color: '#666' }}>{t.line_height}</span>
              {t.wcag_ratio && (
                <span style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', padding: '3px 7px', borderRadius: '6px', background: t.wcag_status === 'pass' ? 'rgba(48,209,88,0.1)' : t.wcag_status === 'fail' ? 'rgba(255,59,48,0.1)' : 'rgba(255,149,0,0.1)', color: t.wcag_status === 'pass' ? '#30D158' : t.wcag_status === 'fail' ? '#FF3B30' : '#FF9500' }}>
                  {t.wcag_ratio}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Spacing */}
      <section id="spacing" style={{ padding: '80px 48px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#FF4500', letterSpacing: '0.18em', marginBottom: '12px' }}>SISTEMA DE SPACING</div>
        <h2 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '40px' }}>Escala detectada</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '700px' }}>
          {result.spacing?.map((s: SpacingToken, i: number) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '100px 200px 60px 1fr', alignItems: 'center', gap: '16px', padding: '12px 16px', background: s.off_grid ? 'rgba(255,149,0,0.04)' : '#111', border: `1px solid ${s.off_grid ? 'rgba(255,149,0,0.25)' : 'rgba(255,255,255,0.07)'}`, borderRadius: '10px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono', color: s.off_grid ? '#FF9500' : '#666' }}>{s.token}</span>
              <div style={{ height: '5px', background: s.off_grid ? '#FF9500' : '#FF4500', borderRadius: '2px', width: s.value, maxWidth: '180px', opacity: 0.7 }} />
              <span style={{ fontSize: '12px', fontFamily: 'IBM Plex Mono', fontWeight: 500, color: s.off_grid ? '#FF9500' : '#F0EDE8' }}>{s.value}</span>
              <span style={{ fontSize: '12px', color: '#666' }}>{s.usage}{s.off_grid ? ' — ⚠ off-grid' : ''}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Issues */}
      <section id="issues" style={{ padding: '80px 48px', borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0D0D0D' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#FF4500', letterSpacing: '0.18em', marginBottom: '12px' }}>INCONSISTENCIAS</div>
        <h2 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '40px' }}>{result.issues?.length || 0} issues detectados</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {result.issues?.map((issue: Issue) => (
            <details key={issue.id} style={{ background: '#111', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', overflow: 'hidden' }}>
              <summary style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', cursor: 'pointer', listStyle: 'none' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: sevColor[issue.severity], flexShrink: 0, boxShadow: `0 0 8px ${sevColor[issue.severity]}60` }} />
                <span style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', padding: '2px 8px', borderRadius: '6px', background: `${sevColor[issue.severity]}18`, color: sevColor[issue.severity], flexShrink: 0 }}>
                  {issue.severity}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 500, color: '#F0EDE8', flex: 1 }}>{issue.title}</span>
                <span style={{ fontSize: '11px', color: '#666', fontFamily: 'IBM Plex Mono' }}>{issue.category}</span>
              </summary>
              <div style={{ padding: '0 20px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ marginTop: '16px', background: 'rgba(255,69,0,0.06)', border: '1px solid rgba(255,69,0,0.15)', borderRadius: '8px', padding: '8px 12px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#FF4500', marginBottom: '12px' }}>
                  {issue.standard}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ background: '#1A1A1A', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#666', marginBottom: '4px', letterSpacing: '0.08em' }}>FRECUENCIA</div>
                    <div style={{ fontSize: '12px', color: '#F0EDE8', lineHeight: 1.5 }}>{issue.frequency}</div>
                  </div>
                  <div style={{ background: '#1A1A1A', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#666', marginBottom: '4px', letterSpacing: '0.08em' }}>IMPACTO</div>
                    <div style={{ fontSize: '12px', color: '#F0EDE8', lineHeight: 1.5 }}>{issue.impact}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ background: 'rgba(255,59,48,0.05)', border: '1px solid rgba(255,59,48,0.15)', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#FF3B30', marginBottom: '6px', letterSpacing: '0.08em' }}>ANTES</div>
                    <code style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono', color: '#ccc' }}>{issue.before}</code>
                  </div>
                  <div style={{ background: 'rgba(48,209,88,0.05)', border: '1px solid rgba(48,209,88,0.15)', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '10px', fontFamily: 'IBM Plex Mono', color: '#30D158', marginBottom: '6px', letterSpacing: '0.08em' }}>DESPUÉS</div>
                    <code style={{ fontSize: '11px', fontFamily: 'IBM Plex Mono', color: '#ccc' }}>{issue.after}</code>
                  </div>
                </div>
                <div style={{ background: 'rgba(48,209,88,0.05)', borderLeft: '2px solid #30D158', padding: '10px 14px', borderRadius: '0 8px 8px 0', fontSize: '12px', color: '#aaa', lineHeight: 1.6 }}>
                  ✦ {issue.fix}
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Tokens */}
      <section id="tokens" style={{ padding: '80px 48px' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#FF4500', letterSpacing: '0.18em', marginBottom: '12px' }}>DESIGN TOKENS</div>
        <h2 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '40px' }}>Exportar tokens</h2>
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', background: '#1A1A1A', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <span style={{ fontSize: '12px', fontFamily: 'IBM Plex Mono', color: '#666' }}>design-tokens.json · W3C Design Tokens format</span>
          </div>
          <pre style={{ padding: '24px', fontSize: '12px', fontFamily: 'IBM Plex Mono', color: '#aaa', lineHeight: 1.7, overflow: 'auto', maxHeight: '400px', whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(result.tokens_json, null, 2)}
          </pre>
        </div>
      </section>

    </div>
  )
}

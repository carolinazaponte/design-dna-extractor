import Link from 'next/link'

export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh', background: '#080808', color: '#F0EDE8', fontFamily: 'IBM Plex Sans, sans-serif' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 48px', height: '60px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <span style={{ fontWeight: 700, fontSize: '15px', letterSpacing: '-0.02em' }}>
          Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor
        </span>
        <Link href="/auth" style={{ background: '#FF4500', color: '#fff', padding: '8px 20px', borderRadius: '9999px', fontSize: '13px', fontWeight: 500 }}>
          Empezar gratis
        </Link>
      </nav>

      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '120px 48px 80px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#FF4500', letterSpacing: '0.18em', marginBottom: '28px' }}>
          DESIGN SYSTEM AUDIT · POWERED BY CLAUDE
        </div>
        <h1 style={{ fontSize: 'clamp(48px, 7vw, 88px)', fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.04em', marginBottom: '28px' }}>
          El <span style={{ color: '#FF4500' }}>ADN visual</span><br />de cualquier producto
        </h1>
        <p style={{ fontSize: '18px', fontWeight: 300, color: '#666', lineHeight: 1.65, maxWidth: '520px', margin: '0 auto 48px' }}>
          Subí 5–10 screenshots. Claude extrae la paleta, tipografía, spacing y componentes — y detecta inconsistencias con fundamento en WCAG 2.2, Nielsen y W3C Design Tokens.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/auth" style={{ background: '#FF4500', color: '#fff', padding: '14px 32px', borderRadius: '9999px', fontSize: '15px', fontWeight: 500 }}>
            Crear cuenta gratis →
          </Link>
          <a href="#how" style={{ border: '1px solid rgba(255,255,255,0.15)', color: '#aaa', padding: '14px 32px', borderRadius: '9999px', fontSize: '15px' }}>
            Ver cómo funciona
          </a>
        </div>
      </section>

      <section id="how" style={{ maxWidth: '900px', margin: '0 auto', padding: '80px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', overflow: 'hidden' }}>
          {[
            { n: '01', title: 'Subís screenshots', body: '5 a 10 capturas de cualquier producto. Claude analiza cada imagen con visión computacional.' },
            { n: '02', title: 'Se extrae el ADN', body: 'Paleta semántica, escala tipográfica, spacing, componentes — con tokens listos para usar.' },
            { n: '03', title: 'Acción inmediata', body: 'Cada inconsistencia tiene severidad, impacto y un fix específico. Sin ambigüedad.' },
          ].map(s => (
            <div key={s.n} style={{ background: '#111', padding: '40px 32px' }}>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#FF4500', marginBottom: '16px' }}>{s.n}</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', marginBottom: '10px' }}>{s.title}</h3>
              <p style={{ fontSize: '14px', color: '#666', lineHeight: 1.65 }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '32px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 700, fontSize: '14px' }}>Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor</span>
        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#444' }}>Backed by WCAG 2.2 · Nielsen · W3C Design Tokens</span>
      </footer>
    </main>
  )
}

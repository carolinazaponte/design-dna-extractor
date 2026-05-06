'use client'
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'

export default function AnalyzePage() {
  const [files, setFiles] = useState<File[]>([])
  const [title, setTitle] = useState('')
  const [uploading, setUploading] = useState(false)
  const [step, setStep] = useState<'upload' | 'analyzing'>('upload')
  const [progress, setProgress] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const onDrop = useCallback((accepted: File[]) => {
    setFiles(prev => [...prev, ...accepted].slice(0, 10))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 10,
  })

  async function handleSubmit() {
    if (!files.length || !title.trim()) return
    setUploading(true)
    setStep('analyzing')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }

      // 1. Upload screenshots to Supabase Storage
      setProgress('Subiendo screenshots...')
      const analysisId = uuidv4()
      const uploadedUrls: string[] = []

      for (const file of files) {
        const path = `${user.id}/${analysisId}/${file.name}`
        const { error } = await supabase.storage
          .from('screenshots')
          .upload(path, file)
        if (error) throw error
        const { data: { publicUrl } } = supabase.storage
          .from('screenshots')
          .getPublicUrl(path)
        uploadedUrls.push(publicUrl)
      }

      // 2. Create analysis record in DB
      setProgress('Creando registro...')
      const { error: insertError } = await supabase
        .from('analyses')
        .insert({
          id: analysisId,
          user_id: user.id,
          title: title.trim(),
          screenshot_urls: uploadedUrls,
          status: 'pending',
          result: null,
        })
      if (insertError) throw insertError

      // 3. Call analyze API
      setProgress('Claude está analizando las imágenes...')
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis_id: analysisId, screenshot_urls: uploadedUrls, title }),
      })
      if (!res.ok) throw new Error('Analysis failed')

      // 4. Redirect to result
      router.push(`/analyze/${analysisId}`)
    } catch (err) {
      console.error(err)
      setStep('upload')
      setUploading(false)
      setProgress('')
    }
  }

  const s: Record<string, React.CSSProperties> = {
    page:   { minHeight: '100vh', background: '#F6F7F8', fontFamily: 'IBM Plex Sans, sans-serif' },
    nav:    { background: '#fff', borderBottom: '1px solid #DAE0E6', padding: '0 48px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    main:   { maxWidth: '680px', margin: '0 auto', padding: '48px 24px' },
    h1:     { fontSize: '24px', fontWeight: 600, color: '#1A1A1B', marginBottom: '8px' },
    sub:    { fontSize: '14px', color: '#5F6062', marginBottom: '32px', lineHeight: 1.5 },
    label:  { fontSize: '12px', color: '#5F6062', fontFamily: 'IBM Plex Mono', letterSpacing: '0.08em', display: 'block', marginBottom: '8px', marginTop: '24px' },
    input:  { width: '100%', padding: '12px 16px', background: '#fff', border: '1px solid #DAE0E6', borderRadius: '8px', fontSize: '14px', color: '#1A1A1B', outline: 'none' },
    drop:   { border: `2px dashed ${isDragActive ? '#FF4500' : '#DAE0E6'}`, borderRadius: '12px', padding: '48px 24px', textAlign: 'center', background: isDragActive ? 'rgba(255,69,0,0.03)' : '#fff', cursor: 'pointer', transition: 'all 0.2s', marginTop: '8px' },
    grid:   { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', marginTop: '16px' },
    thumb:  { aspectRatio: '1', background: '#EDEFF1', borderRadius: '8px', overflow: 'hidden', position: 'relative' },
    remove: { position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    btn:    { width: '100%', padding: '14px', background: '#FF4500', color: '#fff', border: 'none', borderRadius: '9999px', fontSize: '15px', fontWeight: 500, marginTop: '32px', opacity: (!files.length || !title.trim() || uploading) ? 0.5 : 1 },
    analyzing: { textAlign: 'center', padding: '80px 24px' },
  }

  if (step === 'analyzing') return (
    <div style={s.page}>
      <nav style={s.nav}>
        <span style={{ fontWeight: 700, fontSize: '15px', color: '#1A1A1B' }}>Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor</span>
      </nav>
      <div style={{ ...s.main, ...s.analyzing }}>
        <div style={{ fontSize: '48px', marginBottom: '24px' }}>🧬</div>
        <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1A1A1B', marginBottom: '12px' }}>Extrayendo el ADN de diseño</h2>
        <p style={{ fontSize: '14px', color: '#5F6062', marginBottom: '32px' }}>{progress}</p>
        <div style={{ width: '200px', height: '4px', background: '#EDEFF1', borderRadius: '2px', margin: '0 auto', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: '#FF4500', borderRadius: '2px', animation: 'progress 2s ease-in-out infinite' }} />
        </div>
        <style>{`@keyframes progress { 0% { width: 0%; } 50% { width: 70%; } 100% { width: 100%; } }`}</style>
      </div>
    </div>
  )

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <span style={{ fontWeight: 700, fontSize: '15px', color: '#1A1A1B' }}>Design <span style={{ color: '#FF4500' }}>DNA</span> Extractor</span>
        <a href="/dashboard" style={{ fontSize: '13px', color: '#5F6062' }}>← Dashboard</a>
      </nav>
      <main style={s.main}>
        <h1 style={s.h1}>Nueva auditoría</h1>
        <p style={s.sub}>Subí 5–10 screenshots de cualquier producto. Claude extraerá la paleta, tipografía, spacing y componentes, y detectará inconsistencias.</p>

        <label style={s.label}>NOMBRE DEL PROYECTO</label>
        <input style={s.input} value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej: Reddit — Audit Q2 2026" />

        <label style={s.label}>SCREENSHOTS ({files.length}/10)</label>
        <div {...getRootProps()} style={s.drop}>
          <input {...getInputProps()} />
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>📸</div>
          <p style={{ fontSize: '14px', color: '#1A1A1B', fontWeight: 500 }}>
            {isDragActive ? 'Soltá las imágenes aquí' : 'Arrastrá screenshots o hacé click para seleccionar'}
          </p>
          <p style={{ fontSize: '12px', color: '#5F6062', marginTop: '4px' }}>PNG, JPG, WEBP · Máximo 10 imágenes</p>
        </div>

        {files.length > 0 && (
          <div style={s.grid}>
            {files.map((f, i) => (
              <div key={i} style={s.thumb}>
                <img src={URL.createObjectURL(f)} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button style={s.remove} onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}>×</button>
              </div>
            ))}
          </div>
        )}

        <button style={s.btn} onClick={handleSubmit} disabled={!files.length || !title.trim() || uploading}>
          {uploading ? 'Procesando...' : `Analizar ${files.length} screenshot${files.length !== 1 ? 's' : ''} →`}
        </button>
      </main>
    </div>
  )
}

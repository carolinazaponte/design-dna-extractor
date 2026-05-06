# Design DNA Extractor

Sube screenshots de cualquier producto. Claude extrae la paleta, tipografía, spacing y componentes — y detecta inconsistencias con fundamento en WCAG 2.2, Nielsen y W3C Design Tokens.

## Stack
- **Next.js 14** (App Router)
- **Supabase** — Auth + PostgreSQL + Storage
- **Anthropic API** — Claude con visión
- **Vercel** — Deploy

---

## Paso a paso: Deploy completo

### PASO 1 — Clonar y configurar localmente

```bash
# 1.1 Clonar el repo
git clone https://github.com/TU_USUARIO/design-dna-extractor.git
cd design-dna-extractor

# 1.2 Instalar dependencias
npm install

# 1.3 Copiar el archivo de variables de entorno
cp .env.local.example .env.local
```

Ahora abrí `.env.local` en tu editor y completá las variables (ver Paso 2 y 3).

---

### PASO 2 — Configurar Supabase

**2.1 Crear proyecto**
1. Ir a https://supabase.com/dashboard
2. Click en "New project"
3. Elegí un nombre (ej: `design-dna-extractor`) y una contraseña para la DB
4. Seleccioná la región más cercana a vos
5. Esperá ~2 minutos hasta que el proyecto esté listo

**2.2 Correr la migración SQL**
1. En el dashboard de Supabase, ir a **SQL Editor** (ícono de base de datos)
2. Click en "New query"
3. Copiá y pegá todo el contenido de `supabase/migrations/001_initial.sql`
4. Click en "Run" (o Ctrl+Enter)
5. Deberías ver "Success. No rows returned"

**2.3 Configurar Auth**
1. Ir a **Authentication > Providers**
2. Habilitar **Email** (magic link) — viene habilitado por default
3. Para Google OAuth (opcional):
   - Ir a https://console.cloud.google.com
   - Crear un proyecto y habilitar Google+ API
   - Crear credenciales OAuth 2.0
   - URL de callback: `https://TU_PROYECTO.supabase.co/auth/v1/callback`
   - Copiar Client ID y Secret a Supabase > Authentication > Providers > Google

**2.4 Obtener las API keys**
1. Ir a **Settings > API**
2. Copiar:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`

Pegá estos valores en tu `.env.local`.

---

### PASO 3 — Obtener Anthropic API Key

1. Ir a https://console.anthropic.com
2. Settings > API Keys > Create Key
3. Copiar el valor → `ANTHROPIC_API_KEY` en `.env.local`

---

### PASO 4 — Probar localmente

```bash
npm run dev
```

Abrí http://localhost:3000. Deberías ver la landing page.

Probá el flujo completo:
1. Click en "Crear cuenta" → magic link te llega al email
2. Click en el link → entrás al dashboard
3. Click en "Nueva auditoría" → subís screenshots
4. Claude las analiza → ves el reporte

---

### PASO 5 — Subir a GitHub

```bash
# Si no lo hiciste todavía, inicializá el repo
git init
git add .
git commit -m "feat: initial commit"

# Crear repo en GitHub (desde el browser o GitHub CLI)
gh repo create design-dna-extractor --public

# Push
git branch -M main
git remote add origin https://github.com/TU_USUARIO/design-dna-extractor.git
git push -u origin main
```

---

### PASO 6 — Deploy en Vercel

**6.1 Conectar repo**
1. Ir a https://vercel.com/new
2. Click en "Import Git Repository"
3. Seleccionar `design-dna-extractor`
4. Framework: Next.js (se detecta automáticamente)
5. NO hacer click en Deploy todavía — primero agregá las env vars

**6.2 Agregar variables de entorno**
En la pantalla de configuración, sección "Environment Variables", agregar:

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Tu URL de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Tu anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Tu service role key |
| `ANTHROPIC_API_KEY` | Tu API key de Anthropic |
| `NEXT_PUBLIC_APP_URL` | Tu URL de Vercel (podés poner un placeholder y cambiarla después) |

**6.3 Deploy**
Click en "Deploy". Vercel buildea y deploya automáticamente.

**6.4 Copiar la URL de Vercel**
Una vez deployado, copiá la URL (ej: `https://design-dna-extractor.vercel.app`).

---

### PASO 7 — Actualizar la URL en Supabase

Con la URL de producción de Vercel:

1. Ir a Supabase > **Authentication > URL Configuration**
2. Site URL: `https://design-dna-extractor.vercel.app`
3. Redirect URLs: agregar `https://design-dna-extractor.vercel.app/auth/callback`
4. Save

5. Si usás Google OAuth, actualizar también en Google Cloud Console:
   - Authorized redirect URIs: agregar `https://design-dna-extractor.vercel.app/auth/callback`

---

### PASO 8 — Actualizar NEXT_PUBLIC_APP_URL en Vercel

1. Ir a Vercel > tu proyecto > Settings > Environment Variables
2. Editar `NEXT_PUBLIC_APP_URL` con la URL real de Vercel
3. Ir a Deployments > click en los tres puntos del último deploy > "Redeploy"

---

## ✅ Listo

Tu app está en producción. Cada push a `main` triggeará un redeploy automático en Vercel.

## Estructura del proyecto

```
├── app/
│   ├── api/analyze/route.ts    ← API que llama a Claude
│   ├── auth/
│   │   ├── page.tsx            ← Login con magic link y Google
│   │   └── callback/route.ts   ← Callback de OAuth
│   ├── dashboard/page.tsx      ← Historial de análisis
│   ├── analyze/
│   │   ├── page.tsx            ← Subir screenshots
│   │   └── [id]/page.tsx       ← Ver resultado
│   ├── layout.tsx
│   ├── page.tsx                ← Landing page
│   └── globals.css
├── lib/
│   ├── supabase/
│   │   ├── client.ts           ← Supabase para el browser
│   │   ├── server.ts           ← Supabase para el servidor
│   │   └── middleware.ts       ← Auth middleware
│   ├── prompt.ts               ← El prompt de Claude (el cerebro)
│   └── types.ts                ← TypeScript types
├── middleware.ts               ← Protege rutas autenticadas
└── supabase/
    └── migrations/
        └── 001_initial.sql     ← Corre esto en Supabase SQL Editor
```

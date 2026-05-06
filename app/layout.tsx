import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Design DNA Extractor',
  description: 'Audit any product\'s design system from screenshots. Extract colors, typography, spacing, components and inconsistencies — backed by WCAG 2.2, Nielsen heuristics and W3C Design Tokens.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}

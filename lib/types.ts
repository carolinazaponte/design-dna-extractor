export type AnalysisStatus = 'pending' | 'processing' | 'complete' | 'error'

export interface Analysis {
  id: string
  user_id: string
  title: string
  screenshot_urls: string[]
  result: AnalysisResult | null
  status: AnalysisStatus
  created_at: string
}

export interface AnalysisResult {
  colors: ColorToken[]
  typography: TypographyToken[]
  spacing: SpacingToken[]
  components: ComponentInfo[]
  issues: Issue[]
  tokens_json: Record<string, unknown>
}

export interface ColorToken {
  name: string
  value: string
  semantic_name: string
  usage: string
  flag?: 'ok' | 'warn' | 'critical'
  flag_reason?: string
}

export interface TypographyToken {
  token: string
  size: string
  weight: string
  line_height: string
  wcag_ratio?: string
  wcag_status?: 'pass' | 'warn' | 'fail'
}

export interface SpacingToken {
  token: string
  value: string
  usage: string
  off_grid: boolean
}

export interface ComponentInfo {
  name: string
  variants: string[]
  issues: string[]
}

export interface Issue {
  id: string
  severity: 'critical' | 'warning' | 'info'
  title: string
  category: string
  standard: string
  frequency: string
  impact: string
  scope: string[]
  before: string
  after: string
  fix: string
}

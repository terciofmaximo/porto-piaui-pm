// lib/constants.ts
import type { FrenteCode, TaskStatus } from '../types/database'

// ── Identidade Porto Piauí ────────────────────────────────
export const BRAND = {
  greenDark:  '#1F4F25',
  greenMid:   '#86B256',
  greenLight: '#D5F2D9',
  blue:       '#2F6E94',
  lightBlue:  '#45A2D9',
  earthy:     '#BB6B2F',
  cream:      '#F7E2CB',
  navy:       '#122A38',
  white:      '#FFFFFF',
} as const

// ── Cores por frente ──────────────────────────────────────
export const FRENTE_COLORS: Record<FrenteCode, string> = {
  JUR: '#2F6E94',
  ENG: '#86B256',
  OPS: '#45A2D9',
  LOG: '#8B6B9E',
  REG: '#E06060',
  FIN: '#C0873A',
  GOV: '#BB6B2F',
}

export const FRENTE_LABELS: Record<FrenteCode, string> = {
  JUR: 'Comercial / Jurídico',
  ENG: 'Engenharia',
  OPS: 'Operações',
  LOG: 'Logística',
  REG: 'Regulatório',
  FIN: 'Financeiro',
  GOV: 'Gov. Estado',
}

// ── Status de tarefas ────────────────────────────────────
export const STATUS_LABELS: Record<TaskStatus, string> = {
  nao_iniciado: 'Não iniciado',
  em_andamento: 'Em andamento',
  concluido:    'Concluído',
  atrasado:     'Atrasado',
  bloqueado:    'Bloqueado',
}

export const STATUS_COLORS: Record<TaskStatus, { bg: string; text: string; border: string }> = {
  nao_iniciado: { bg: '#F4F4F2', text: '#555',     border: '#D0D0CC' },
  em_andamento: { bg: '#E6F1FB', text: '#185FA5',  border: '#45A2D9' },
  concluido:    { bg: '#EAF3DE', text: '#3B6D11',  border: '#86B256' },
  atrasado:     { bg: '#FCEBEB', text: '#A32D2D',  border: '#E24B4A' },
  bloqueado:    { bg: '#FAEEDA', text: '#854F0B',  border: '#EF9F27' },
}

// ── Semanas → datas (base: 23/03/2026) ───────────────────
const PROJECT_START = new Date('2026-03-23')

export const weekToDate = (week: number): Date => {
  const d = new Date(PROJECT_START)
  d.setDate(d.getDate() + (week - 1) * 7)
  return d
}

export const weekLabel = (week: number): string => {
  const d = weekToDate(week)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export const TOTAL_WEEKS = 13
export const WEEK_LABELS = Array.from({ length: TOTAL_WEEKS }, (_, i) => ({
  week:  i + 1,
  label: `S${i + 1}`,
  date:  weekLabel(i + 1),
}))

// ── Meses do projeto ─────────────────────────────────────
export const MONTH_SPANS = [
  { label: 'Março',  start: 1,  end: 2  },
  { label: 'Abril',  start: 3,  end: 6  },
  { label: 'Maio',   start: 7,  end: 10 },
  { label: 'Junho',  start: 11, end: 13 },
]

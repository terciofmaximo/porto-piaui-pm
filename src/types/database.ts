// ============================================================
// types/database.ts — gerado a partir do schema Supabase
// ============================================================

export type TaskStatus = 'nao_iniciado' | 'em_andamento' | 'concluido' | 'atrasado' | 'bloqueado'
export type TaskType   = 'task' | 'marco'
export type FrenteCode = 'JUR' | 'ENG' | 'OPS' | 'LOG' | 'REG' | 'FIN' | 'GOV'
export type UserRole   = 'admin' | 'editor' | 'viewer'

export interface Profile {
  id:         string
  full_name:  string
  email:      string
  role:       UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Project {
  id:          string
  name:        string
  description: string | null
  client:      string | null
  start_week:  number
  total_weeks: number
  start_date:  string
  created_by:  string | null
  created_at:  string
  updated_at:  string
}

export interface Frente {
  id:         string
  project_id: string
  code:       FrenteCode
  name:       string
  color_hex:  string
  sort_order: number
  created_at: string
}

export interface Task {
  id:           string
  project_id:   string
  frente_id:    string
  task_type:    TaskType
  title:        string
  description:  string | null
  responsible:  string | null
  assigned_to:  string | null
  week_start:   number
  week_end:     number
  status:       TaskStatus
  progress_pct: number
  is_critical:  boolean
  depends_on:   string[]
  notes:        string | null
  sort_order:   number
  created_by:   string | null
  created_at:   string
  updated_at:   string
  // joins opcionais
  frente?:      Frente
  assignee?:    Profile
}

export interface TaskAuditLog {
  id:         string
  task_id:    string
  project_id: string
  changed_by: string | null
  changed_at: string
  field_name: string
  old_value:  string | null
  new_value:  string | null
  changer?:   Profile
}

export interface TaskComment {
  id:         string
  task_id:    string
  author_id:  string
  body:       string
  created_at: string
  updated_at: string
  author?:    Profile
}

export interface ProjectMember {
  project_id: string
  user_id:    string
  role:       UserRole
  joined_at:  string
  profile?:   Profile
}

// ── View types (para o Gantt) ─────────────────────────────
export interface GanttRow {
  type:       'frente' | 'task' | 'marco'
  frente:     Frente
  task?:      Task
  label:      string
  colorHex:   string
  weekStart?: number
  weekEnd?:   number
  status?:    TaskStatus
  isCritical?: boolean
}

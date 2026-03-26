// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import type { Task, TaskStatus } from '../types/database'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  as string
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnon)

// ── Auth helpers ──────────────────────────────────────────
export const signIn = (email: string, password: string) =>
  supabase.auth.signInWithPassword({ email, password })

export const signOut = () => supabase.auth.signOut()

export const getSession = () => supabase.auth.getSession()

// ── Project queries ───────────────────────────────────────
export const getProject = (id: string) =>
  supabase.from('projects').select('*').eq('id', id).single()

export const getProjectMembers = (projectId: string) =>
  supabase
    .from('project_members')
    .select('*, profile:profiles(*)')
    .eq('project_id', projectId)

// ── Frentes queries ───────────────────────────────────────
export const getFrente = (projectId: string) =>
  supabase
    .from('frentes')
    .select('*')
    .eq('project_id', projectId)
    .order('sort_order')

// ── Task queries ──────────────────────────────────────────
export const getTasks = (projectId: string) =>
  supabase
    .from('tasks')
    .select('*, frente:frentes(*), assignee:profiles(*)')
    .eq('project_id', projectId)
    .order('frente_id')
    .order('sort_order')

export const getTask = (taskId: string) =>
  supabase
    .from('tasks')
    .select('*, frente:frentes(*), assignee:profiles(*)')
    .eq('id', taskId)
    .single()

export const updateTaskStatus = (taskId: string, status: TaskStatus) =>
  supabase.from('tasks').update({ status }).eq('id', taskId)

export const updateTaskWeeks = (taskId: string, weekStart: number, weekEnd: number) =>
  supabase.from('tasks').update({ week_start: weekStart, week_end: weekEnd }).eq('id', taskId)

export const updateTaskProgress = (taskId: string, progressPct: number) =>
  supabase.from('tasks').update({ progress_pct: progressPct }).eq('id', taskId)

export const updateTask = (taskId: string, patch: Partial<Task>) =>
  supabase.from('tasks').update(patch).eq('id', taskId)

// ── Comments ──────────────────────────────────────────────
export const getComments = (taskId: string) =>
  supabase
    .from('task_comments')
    .select('*, author:profiles(*)')
    .eq('task_id', taskId)
    .order('created_at')

export const addComment = (taskId: string, authorId: string, body: string) =>
  supabase.from('task_comments').insert({ task_id: taskId, author_id: authorId, body })

// ── Audit log ─────────────────────────────────────────────
export const getAuditLog = (taskId: string) =>
  supabase
    .from('task_audit_log')
    .select('*, changer:profiles(*)')
    .eq('task_id', taskId)
    .order('changed_at', { ascending: false })

// ── Realtime subscription ────────────────────────────────
export const subscribeToTasks = (projectId: string, callback: () => void) =>
  supabase
    .channel(`tasks:${projectId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'tasks',
      filter: `project_id=eq.${projectId}`,
    }, callback)
    .subscribe()

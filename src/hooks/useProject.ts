// hooks/useProject.ts
import { useEffect, useState, useCallback } from 'react'
import { supabase, getTasks, getFrente, subscribeToTasks } from '../lib/supabase'
import type { Task, Frente, Project } from '../types/database'

// ── useAuth ────────────────────────────────────────────────
export function useAuth() {
  const [user, setUser]       = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  return { user, loading }
}

// ── useProfile ────────────────────────────────────────────
export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    if (!userId) return
    supabase.from('profiles').select('*').eq('id', userId).single()
      .then(({ data }) => setProfile(data))
  }, [userId])

  return profile
}

// ── useTasks ──────────────────────────────────────────────
export function useTasks(projectId: string) {
  const [tasks,    setTasks]   = useState<Task[]>([])
  const [frentes,  setFrente]  = useState<Frente[]>([])
  const [loading,  setLoading] = useState(true)
  const [error,    setError]   = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const [{ data: t, error: te }, { data: f, error: fe }] = await Promise.all([
      getTasks(projectId),
      getFrente(projectId),
    ])
    if (te || fe) setError(te?.message ?? fe?.message ?? 'Erro ao carregar')
    else {
      setTasks(t ?? [])
      setFrente(f ?? [])
    }
    setLoading(false)
  }, [projectId])

  useEffect(() => {
    load()
    const sub = subscribeToTasks(projectId, load)
    return () => { supabase.removeChannel(sub) }
  }, [projectId, load])

  return { tasks, frentes, loading, error, reload: load }
}

// ── useTaskStats ──────────────────────────────────────────
export function useTaskStats(tasks: Task[]) {
  const real = tasks.filter(t => t.task_type === 'task')
  const total     = real.length
  const done      = real.filter(t => t.status === 'concluido').length
  const inProgress= real.filter(t => t.status === 'em_andamento').length
  const late      = real.filter(t => t.status === 'atrasado').length
  const blocked   = real.filter(t => t.status === 'bloqueado').length
  const notStarted= real.filter(t => t.status === 'nao_iniciado').length
  const pct       = total > 0 ? Math.round((done / total) * 100) : 0
  const critical  = real.filter(t => t.is_critical && t.status !== 'concluido').length

  return { total, done, inProgress, late, blocked, notStarted, pct, critical }
}

// ── useCurrentWeek ────────────────────────────────────────
export function useCurrentWeek(startDate: string): number {
  const start = new Date(startDate)
  const now   = new Date()
  const diff  = Math.floor((now.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000))
  return Math.max(1, Math.min(13, diff + 1))
}

// App.tsx — ponto de entrada da aplicação
import { useState } from 'react'
import { useAuth, useProfile, useTasks, useCurrentWeek } from './hooks/useProject'
import { GanttChart } from './components/gantt/GanttChart'
import { TaskDrawer } from './components/tasks/TaskDrawer'
import { Dashboard }  from './components/dashboard/Dashboard'
import { signIn, signOut } from './lib/supabase'
import { BRAND } from './lib/constants'
import type { Task, TaskStatus } from './types/database'

// ID do projeto — substitua pelo UUID real após rodar o seed
const PROJECT_ID = 'aaaaaaaa-0000-0000-0000-000000000001'
const START_DATE = '2026-03-23'

type View = 'gantt' | 'dashboard'

export default function App() {
  const { user, loading: authLoading } = useAuth()
  const profile = useProfile(user?.id)

  if (authLoading) return <Spinner />
  if (!user)       return <LoginScreen />

  return <ProjectApp userId={user.id} profile={profile} />
}

// ── Tela principal ────────────────────────────────────────
function ProjectApp({ userId, profile }: { userId: string; profile: any }) {
  const [view,        setView]        = useState<View>('gantt')
  const [activeTask,  setActiveTask]  = useState<Task | null>(null)
  const [filterFrente, setFilterFrente] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const { tasks, frentes, loading, reload } = useTasks(PROJECT_ID)
  const currentWeek = useCurrentWeek(START_DATE)

  const canEdit = profile?.role === 'admin' || profile?.role === 'editor'

  // Filtros
  const filteredTasks = tasks.filter(t => {
    if (filterFrente !== 'all' && t.frente_id !== filterFrente) return false
    if (filterStatus !== 'all' && t.status !== filterStatus)    return false
    return true
  })

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh',
                   background: '#F4F4F2' }}>

      {/* Topbar */}
      <div style={{
        background: BRAND.greenDark,
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        height: 52,
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}>
        <div style={{ flex: 1 }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 14, letterSpacing: '.02em' }}>
            Porto Piauí
          </span>
          <span style={{ color: BRAND.greenLight, fontSize: 11, marginLeft: 10 }}>
            Operação Czarnikow · 90 dias
          </span>
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', gap: 4 }}>
          {(['gantt','dashboard'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: '6px 14px',
                fontSize: 11,
                fontWeight: 700,
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '.05em',
                background: view === v ? BRAND.earthy : 'rgba(255,255,255,.12)',
                color: '#fff',
              }}
            >
              {v === 'gantt' ? '▦ Gantt' : '◉ Dashboard'}
            </button>
          ))}
        </nav>

        {/* User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: BRAND.greenLight, fontSize: 11 }}>
            {profile?.full_name ?? '...'}
          </span>
          <span style={{
            fontSize: 9, fontWeight: 700,
            background: canEdit ? BRAND.earthy : 'rgba(255,255,255,.2)',
            color: '#fff', padding: '2px 6px', borderRadius: 10,
            textTransform: 'uppercase',
          }}>
            {profile?.role ?? 'viewer'}
          </span>
          <button
            onClick={() => signOut()}
            style={{ fontSize: 10, color: BRAND.greenLight, background: 'none',
                     border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Sair
          </button>
        </div>
      </div>

      {/* Semana atual */}
      <div style={{
        background: BRAND.navy, padding: '6px 20px',
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <span style={{ color: BRAND.cream, fontSize: 11, fontWeight: 700 }}>
          Semana atual: S{currentWeek}
        </span>
        <span style={{ color: 'rgba(255,255,255,.4)', fontSize: 11 }}>|</span>

        {/* Filtro frente */}
        <select
          value={filterFrente}
          onChange={e => setFilterFrente(e.target.value)}
          style={selectStyle}
        >
          <option value="all">Todas as frentes</option>
          {frentes.map(f => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>

        {/* Filtro status */}
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          style={selectStyle}
        >
          <option value="all">Todos os status</option>
          <option value="nao_iniciado">Não iniciado</option>
          <option value="em_andamento">Em andamento</option>
          <option value="concluido">Concluído</option>
          <option value="atrasado">Atrasado</option>
          <option value="bloqueado">Bloqueado</option>
        </select>

        <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,.45)', fontSize: 10 }}>
          {filteredTasks.filter(t => t.task_type === 'task').length} tarefas
        </span>
      </div>

      {/* Conteúdo principal */}
      <div style={{ padding: '16px 20px' }}>
        {loading ? (
          <Spinner />
        ) : view === 'gantt' ? (
          <div style={{
            background: '#fff',
            borderRadius: 8,
            border: '1px solid #E8E8E4',
            overflow: 'hidden',
          }}>
            <GanttChart
              tasks={filteredTasks}
              frentes={frentes}
              currentWeek={currentWeek}
              canEdit={canEdit}
              onTaskClick={setActiveTask}
            />
          </div>
        ) : (
          <Dashboard
            tasks={tasks}
            frentes={frentes}
            currentWeek={currentWeek}
          />
        )}
      </div>

      {/* Task drawer */}
      <TaskDrawer
        task={activeTask}
        canEdit={canEdit}
        userId=""
        onClose={() => setActiveTask(null)}
        onUpdated={() => { reload(); setActiveTask(null) }}
      />
    </div>
  )
}

// ── Login ────────────────────────────────────────────────
function LoginScreen() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleLogin = async () => {
    setLoading(true)
    setError('')
    const { error: e } = await signIn(email, password)
    if (e) setError(e.message)
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: BRAND.navy,
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 10,
        padding: '32px 36px',
        width: 340,
        boxShadow: '0 8px 40px rgba(0,0,0,.25)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 48, height: 48,
            background: BRAND.greenDark,
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px',
            fontSize: 22,
          }}>
            🚢
          </div>
          <div style={{ fontWeight: 700, fontSize: 16, color: BRAND.navy }}>Porto Piauí</div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
            Gestão de Projetos
          </div>
        </div>

        {error && (
          <div style={{
            background: '#FCEBEB', border: '1px solid #E24B4A',
            borderRadius: 4, padding: '8px 10px',
            fontSize: 11, color: '#A32D2D', marginBottom: 14,
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={loginInput}
          />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            style={loginInput}
          />
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              padding: '11px',
              background: loading ? '#ccc' : BRAND.greenDark,
              color: '#fff',
              border: 'none',
              borderRadius: 5,
              fontSize: 13,
              fontWeight: 700,
              cursor: loading ? 'default' : 'pointer',
              letterSpacing: '.04em',
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Helpers ──────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: 200, color: BRAND.greenDark, fontSize: 13,
    }}>
      Carregando...
    </div>
  )
}

const selectStyle: React.CSSProperties = {
  padding: '4px 8px',
  fontSize: 10,
  border: '1px solid rgba(255,255,255,.2)',
  borderRadius: 4,
  background: 'rgba(255,255,255,.08)',
  color: '#fff',
  cursor: 'pointer',
  outline: 'none',
}

const loginInput: React.CSSProperties = {
  padding: '10px 12px',
  fontSize: 13,
  border: '1px solid #ddd',
  borderRadius: 5,
  outline: 'none',
  fontFamily: 'Arial, sans-serif',
}

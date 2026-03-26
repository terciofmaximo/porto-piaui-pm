// components/dashboard/Dashboard.tsx
import type { Task, Frente } from '../../types/database'
import { useTaskStats } from '../../hooks/useProject'
import { FRENTE_COLORS, FRENTE_LABELS, STATUS_COLORS, STATUS_LABELS, BRAND } from '../../lib/constants'

interface Props {
  tasks:   Task[]
  frentes: Frente[]
  currentWeek: number
}

export function Dashboard({ tasks, frentes, currentWeek }: Props) {
  const stats = useTaskStats(tasks)

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '0 0 24px' }}>

      {/* KPI cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 12,
        marginBottom: 24,
      }}>
        <KpiCard label="Total de tarefas"  value={stats.total}      color={BRAND.navy}      />
        <KpiCard label="Concluídas"        value={stats.done}       color="#3B6D11"         />
        <KpiCard label="Em andamento"      value={stats.inProgress} color={BRAND.blue}      />
        <KpiCard label="Atrasadas"         value={stats.late}       color="#A32D2D"         />
        <KpiCard label="Bloqueadas"        value={stats.blocked}    color="#854F0B"         />
        <KpiCard label="Críticas pendentes" value={stats.critical}  color={BRAND.earthy}   />
        <KpiCard
          label="Progresso geral"
          value={`${stats.pct}%`}
          color={BRAND.greenDark}
          big
        />
        <KpiCard label="Semana atual" value={`S${currentWeek}`} color={BRAND.earthy} />
      </div>

      {/* Barra de progresso geral */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between',
                       fontSize: 11, color: '#888', marginBottom: 6 }}>
          <span style={{ fontWeight: 700, color: BRAND.navy }}>Progresso geral do projeto</span>
          <span>{stats.done} / {stats.total} tarefas concluídas</span>
        </div>
        <div style={{
          height: 10, background: '#E8E8E4', borderRadius: 5, overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${stats.pct}%`,
            background: `linear-gradient(90deg, ${BRAND.greenDark}, ${BRAND.greenMid})`,
            borderRadius: 5,
            transition: 'width .4s ease',
          }} />
        </div>
      </div>

      {/* Progresso por frente */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle>Progresso por frente</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          {frentes.map(f => {
            const fTasks  = tasks.filter(t => t.frente_id === f.id && t.task_type === 'task')
            const done    = fTasks.filter(t => t.status === 'concluido').length
            const total   = fTasks.length
            const pct     = total > 0 ? Math.round((done / total) * 100) : 0
            const late    = fTasks.filter(t => t.status === 'atrasado').length
            const color   = FRENTE_COLORS[f.code]

            return (
              <div key={f.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between',
                               fontSize: 11, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, color: BRAND.navy }}>
                    <span style={{
                      display: 'inline-block', width: 8, height: 8,
                      borderRadius: 2, background: color, marginRight: 6,
                      verticalAlign: 'middle',
                    }} />
                    {f.name}
                    {late > 0 && (
                      <span style={{
                        marginLeft: 8, fontSize: 9, fontWeight: 700,
                        color: '#A32D2D', background: '#FCEBEB',
                        padding: '1px 6px', borderRadius: 10,
                      }}>
                        {late} atrasada{late > 1 ? 's' : ''}
                      </span>
                    )}
                  </span>
                  <span style={{ color: '#888' }}>{done}/{total} · {pct}%</span>
                </div>
                <div style={{
                  height: 7, background: '#E8E8E4', borderRadius: 4, overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: color,
                    borderRadius: 4,
                    transition: 'width .4s ease',
                    opacity: .9,
                  }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Distribuição de status */}
      <div>
        <SectionTitle>Distribuição de status</SectionTitle>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: 8,
          marginTop: 12,
        }}>
          {(['nao_iniciado','em_andamento','concluido','atrasado','bloqueado'] as const).map(s => {
            const count = tasks.filter(t => t.task_type === 'task' && t.status === s).length
            const sc    = STATUS_COLORS[s]
            return (
              <div key={s} style={{
                padding: '10px 12px',
                background: sc.bg,
                border: `1px solid ${sc.border}`,
                borderRadius: 6,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: sc.text }}>{count}</div>
                <div style={{ fontSize: 10, color: sc.text, fontWeight: 600,
                               textTransform: 'uppercase', letterSpacing: '.04em',
                               marginTop: 2 }}>
                  {STATUS_LABELS[s]}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function KpiCard({
  label, value, color, big = false
}: { label: string; value: string | number; color: string; big?: boolean }) {
  return (
    <div style={{
      padding: '12px 14px',
      background: '#fff',
      border: '1px solid #E8E8E4',
      borderRadius: 8,
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: big ? 24 : 20, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 10, color: '#888', fontWeight: 600,
                     textTransform: 'uppercase', letterSpacing: '.04em',
                     marginTop: 3, lineHeight: 1.3 }}>
        {label}
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 700, color: BRAND.navy,
      textTransform: 'uppercase', letterSpacing: '.06em',
      borderBottom: `2px solid ${BRAND.greenDark}`,
      paddingBottom: 6,
    }}>
      {children}
    </div>
  )
}

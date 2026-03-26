// components/gantt/GanttChart.tsx
import React, { useState } from 'react'
import type { Task, Frente, TaskStatus } from '../../types/database'
import { FRENTE_COLORS, STATUS_COLORS, STATUS_LABELS, WEEK_LABELS, MONTH_SPANS, BRAND } from '../../lib/constants'
import { updateTaskStatus, updateTaskWeeks } from '../../lib/supabase'

interface Props {
  tasks:    Task[]
  frentes:  Frente[]
  currentWeek: number
  canEdit:  boolean
  onTaskClick: (task: Task) => void
}

// Agrupa tarefas por frente mantendo a ordem
function groupByFrente(tasks: Task[], frentes: Frente[]) {
  return frentes.map(f => ({
    frente: f,
    tasks:  tasks
      .filter(t => t.frente_id === f.id)
      .sort((a, b) => a.sort_order - b.sort_order),
  })).filter(g => g.tasks.length > 0)
}

export function GanttChart({ tasks, frentes, currentWeek, canEdit, onTaskClick }: Props) {
  const [expandedFrente, setExpandedFrente] = useState<Set<string>>(
    new Set(frentes.map(f => f.id))
  )
  const groups = groupByFrente(tasks, frentes)

  const toggleFrente = (id: string) => {
    setExpandedFrente(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleStatusChange = async (task: Task, status: TaskStatus) => {
    await updateTaskStatus(task.id, status)
  }

  return (
    <div style={{ overflowX: 'auto', fontFamily: 'Arial, sans-serif' }}>
      <table style={{ borderCollapse: 'collapse', minWidth: 900, width: '100%' }}>
        <thead>
          {/* Linha meses */}
          <tr style={{ background: BRAND.navy }}>
            <th style={thStyle(260)} />
            <th style={thStyle(80)} />
            {MONTH_SPANS.map(m => (
              <th
                key={m.label}
                colSpan={m.end - m.start + 1}
                style={{ ...thStyle(0), color: '#fff', fontSize: 11, fontWeight: 700,
                         letterSpacing: '.05em', textTransform: 'uppercase', padding: '6px 4px' }}
              >
                {m.label}
              </th>
            ))}
          </tr>
          {/* Linha semanas */}
          <tr style={{ background: BRAND.greenDark }}>
            <th style={{ ...thStyle(260), textAlign: 'left', paddingLeft: 12,
                         color: '#fff', fontSize: 10, fontWeight: 700 }}>
              Tarefa / Entrega
            </th>
            <th style={{ ...thStyle(80), color: '#fff', fontSize: 10, fontWeight: 700 }}>
              Responsável
            </th>
            {WEEK_LABELS.map(w => (
              <th key={w.week} style={{
                ...thStyle(44),
                color: w.week === currentWeek ? BRAND.cream : '#fff',
                background: w.week === currentWeek ? BRAND.earthy : BRAND.greenDark,
                fontSize: 10, fontWeight: 700,
              }}>
                {w.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map(({ frente, tasks: fTasks }) => (
            <React.Fragment key={frente.id}>
              {/* Linha de frente */}
              <tr
                onClick={() => toggleFrente(frente.id)}
                style={{ cursor: 'pointer', background: BRAND.greenDark }}
              >
                <td
                  colSpan={2 + WEEK_LABELS.length}
                  style={{
                    padding: '7px 12px',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '.04em',
                    textTransform: 'uppercase',
                    borderBottom: `2px solid ${FRENTE_COLORS[frente.code]}`,
                  }}
                >
                  <span style={{
                    display: 'inline-block',
                    width: 10, height: 10,
                    borderRadius: 2,
                    background: FRENTE_COLORS[frente.code],
                    marginRight: 8,
                    verticalAlign: 'middle',
                  }} />
                  {frente.name}
                  <span style={{ marginLeft: 8, opacity: .6, fontSize: 10 }}>
                    {expandedFrente.has(frente.id) ? '▾' : '▸'} {fTasks.length} itens
                  </span>
                </td>
              </tr>

              {/* Tarefas da frente */}
              {expandedFrente.has(frente.id) && fTasks.map((task, idx) => {
                const isMilestone = task.task_type === 'marco'
                const bg = isMilestone
                  ? '#EEF5EE'
                  : idx % 2 === 0 ? '#fff' : '#F9F9F7'
                const color = FRENTE_COLORS[frente.code]

                return (
                  <tr key={task.id} style={{ background: bg }}>
                    {/* Nome */}
                    <td
                      onClick={() => onTaskClick(task)}
                      style={{
                        padding: '5px 8px 5px 20px',
                        fontSize: isMilestone ? 10 : 11,
                        fontWeight: isMilestone ? 700 : task.is_critical ? 600 : 400,
                        color: isMilestone ? BRAND.navy : BRAND.navy,
                        cursor: 'pointer',
                        borderBottom: '1px solid #E8E8E4',
                        maxWidth: 260,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={task.title}
                    >
                      {isMilestone && <span style={{ marginRight: 4 }}>★</span>}
                      {task.is_critical && !isMilestone && (
                        <span style={{ marginRight: 4, color: BRAND.earthy }}>●</span>
                      )}
                      {task.title}
                    </td>

                    {/* Responsável */}
                    <td style={{
                      fontSize: 9, color: '#777', textAlign: 'center',
                      fontStyle: 'italic', borderBottom: '1px solid #E8E8E4',
                      padding: '0 4px',
                    }}>
                      {task.responsible ?? '—'}
                    </td>

                    {/* Células de semana */}
                    {WEEK_LABELS.map(w => {
                      const inRange = w.week >= task.week_start && w.week <= task.week_end
                      const isStart = w.week === task.week_start
                      const isEnd   = w.week === task.week_end

                      return (
                        <td
                          key={w.week}
                          style={{
                            padding: '4px 2px',
                            borderBottom: '1px solid #E8E8E4',
                            borderLeft: w.week === currentWeek ? `1px solid ${BRAND.earthy}` : undefined,
                            borderRight: w.week === currentWeek ? `1px solid ${BRAND.earthy}` : undefined,
                            background: w.week === currentWeek ? 'rgba(187,107,47,.05)' : undefined,
                            position: 'relative',
                          }}
                        >
                          {isMilestone && w.week === task.week_start ? (
                            <div style={{
                              width: 16, height: 16,
                              background: BRAND.navy,
                              transform: 'rotate(45deg)',
                              margin: '0 auto',
                            }} />
                          ) : inRange ? (
                            <div style={{
                              height: 14,
                              background: color,
                              opacity: task.status === 'concluido' ? 1
                                      : task.status === 'atrasado' ? .5 : .85,
                              borderRadius: isStart && isEnd ? 3
                                           : isStart ? '3px 0 0 3px'
                                           : isEnd   ? '0 3px 3px 0' : 0,
                              position: 'relative',
                              overflow: 'hidden',
                            }}>
                              {/* Barra de progresso interna */}
                              {isStart && task.progress_pct > 0 && (
                                <div style={{
                                  position: 'absolute', left: 0, top: 0, bottom: 0,
                                  width: `${task.progress_pct}%`,
                                  background: 'rgba(255,255,255,.35)',
                                }} />
                              )}
                            </div>
                          ) : null}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const thStyle = (width: number): React.CSSProperties => ({
  width:     width || undefined,
  minWidth:  width || undefined,
  padding:   '5px 4px',
  textAlign: 'center',
  borderBottom: '1px solid rgba(255,255,255,.15)',
  fontFamily: 'Arial, sans-serif',
})

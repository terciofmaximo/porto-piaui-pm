// components/tasks/TaskDrawer.tsx
// Painel lateral que abre ao clicar em uma tarefa no Gantt.
// Permite editar status, progresso, responsável, semanas, e adicionar comentários.

import { useState, useEffect } from 'react'
import type { Task, TaskStatus } from '../../types/database'
import {
  STATUS_LABELS, STATUS_COLORS, FRENTE_COLORS, BRAND
} from '../../lib/constants'
import {
  updateTask, getComments, addComment, getAuditLog
} from '../../lib/supabase'

interface Props {
  task:       Task | null
  canEdit:    boolean
  userId:     string
  onClose:    () => void
  onUpdated:  () => void
}

export function TaskDrawer({ task, canEdit, userId, onClose, onUpdated }: Props) {
  const [tab,      setTab]      = useState<'detail' | 'comments' | 'history'>('detail')
  const [comments, setComments] = useState<any[]>([])
  const [audit,    setAudit]    = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [saving,   setSaving]   = useState(false)

  // Form state
  const [status,      setStatus]      = useState<TaskStatus>('nao_iniciado')
  const [progress,    setProgress]    = useState(0)
  const [responsible, setResponsible] = useState('')
  const [weekStart,   setWeekStart]   = useState(1)
  const [weekEnd,     setWeekEnd]     = useState(1)
  const [notes,       setNotes]       = useState('')

  useEffect(() => {
    if (!task) return
    setStatus(task.status)
    setProgress(task.progress_pct)
    setResponsible(task.responsible ?? '')
    setWeekStart(task.week_start)
    setWeekEnd(task.week_end)
    setNotes(task.notes ?? '')
    setTab('detail')
    getComments(task.id).then(({ data }) => setComments(data ?? []))
    getAuditLog(task.id).then(({ data }) => setAudit(data ?? []))
  }, [task])

  if (!task) return null

  const frenteColor = task.frente
    ? FRENTE_COLORS[task.frente.code]
    : BRAND.greenDark

  const handleSave = async () => {
    setSaving(true)
    await updateTask(task.id, {
      status,
      progress_pct: progress,
      responsible: responsible || null,
      week_start: weekStart,
      week_end:   weekEnd,
      notes:      notes || null,
    })
    setSaving(false)
    onUpdated()
  }

  const handleComment = async () => {
    if (!newComment.trim()) return
    await addComment(task.id, userId, newComment.trim())
    setNewComment('')
    const { data } = await getComments(task.id)
    setComments(data ?? [])
  }

  const statusOpts: TaskStatus[] = [
    'nao_iniciado','em_andamento','concluido','atrasado','bloqueado'
  ]

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(18,42,56,.35)',
          zIndex: 40,
        }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: 420,
        background: '#fff',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Arial, sans-serif',
        boxShadow: '-4px 0 24px rgba(0,0,0,.12)',
      }}>
        {/* Header */}
        <div style={{
          padding: '14px 16px',
          background: frenteColor,
          color: '#fff',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 10, opacity: .8, textTransform: 'uppercase',
                            letterSpacing: '.06em', marginBottom: 4 }}>
                {task.task_type === 'marco' ? '★ Marco crítico' : task.frente?.name}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.4, maxWidth: 340 }}>
                {task.title}
              </div>
            </div>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', color: '#fff',
                       fontSize: 18, cursor: 'pointer', padding: '0 4px' }}
            >
              ✕
            </button>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginTop: 12 }}>
            {(['detail','comments','history'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '4px 10px',
                  fontSize: 10,
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: 3,
                  cursor: 'pointer',
                  background: tab === t ? 'rgba(255,255,255,.25)' : 'transparent',
                  color: '#fff',
                  textTransform: 'uppercase',
                  letterSpacing: '.04em',
                }}
              >
                {t === 'detail' ? 'Detalhes' : t === 'comments' ? 'Comentários' : 'Histórico'}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>

          {tab === 'detail' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Status */}
              <div>
                <Label>Status</Label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                  {statusOpts.map(s => {
                    const sc = STATUS_COLORS[s]
                    return (
                      <button
                        key={s}
                        disabled={!canEdit}
                        onClick={() => setStatus(s)}
                        style={{
                          padding: '4px 10px',
                          fontSize: 10,
                          fontWeight: 600,
                          border: `1px solid ${status === s ? sc.border : '#ddd'}`,
                          borderRadius: 12,
                          cursor: canEdit ? 'pointer' : 'default',
                          background: status === s ? sc.bg : '#f8f8f8',
                          color: status === s ? sc.text : '#888',
                        }}
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Progresso */}
              <div>
                <Label>Progresso — {progress}%</Label>
                <input
                  type="range" min={0} max={100} step={5}
                  value={progress}
                  disabled={!canEdit}
                  onChange={e => setProgress(Number(e.target.value))}
                  style={{ width: '100%', marginTop: 6, accentColor: frenteColor }}
                />
              </div>

              {/* Semanas */}
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <Label>Semana início</Label>
                  <input
                    type="number" min={1} max={13}
                    value={weekStart}
                    disabled={!canEdit}
                    onChange={e => setWeekStart(Number(e.target.value))}
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <Label>Semana fim</Label>
                  <input
                    type="number" min={1} max={13}
                    value={weekEnd}
                    disabled={!canEdit}
                    onChange={e => setWeekEnd(Number(e.target.value))}
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Responsável */}
              <div>
                <Label>Responsável</Label>
                <input
                  type="text"
                  value={responsible}
                  disabled={!canEdit}
                  onChange={e => setResponsible(e.target.value)}
                  placeholder="Nome ou área"
                  style={{ ...inputStyle, width: '100%' }}
                />
              </div>

              {/* Notas */}
              <div>
                <Label>Notas</Label>
                <textarea
                  value={notes}
                  disabled={!canEdit}
                  onChange={e => setNotes(e.target.value)}
                  rows={4}
                  placeholder="Observações, impedimentos, contexto..."
                  style={{
                    ...inputStyle,
                    width: '100%',
                    resize: 'vertical',
                    fontFamily: 'Arial, sans-serif',
                  }}
                />
              </div>
            </div>
          )}

          {tab === 'comments' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {comments.length === 0 && (
                <p style={{ color: '#999', fontSize: 12, textAlign: 'center',
                             marginTop: 24 }}>
                  Nenhum comentário ainda.
                </p>
              )}
              {comments.map((c: any) => (
                <div key={c.id} style={{
                  padding: '10px 12px',
                  background: '#F9F9F7',
                  borderRadius: 6,
                  borderLeft: `3px solid ${frenteColor}`,
                }}>
                  <div style={{ fontSize: 10, color: '#888', marginBottom: 4 }}>
                    <strong style={{ color: BRAND.navy }}>
                      {c.author?.full_name ?? 'Usuário'}
                    </strong>
                    {' · '}
                    {new Date(c.created_at).toLocaleDateString('pt-BR')}
                  </div>
                  <div style={{ fontSize: 12, color: BRAND.navy, lineHeight: 1.5 }}>
                    {c.body}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'history' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {audit.length === 0 && (
                <p style={{ color: '#999', fontSize: 12, textAlign: 'center',
                             marginTop: 24 }}>
                  Nenhuma alteração registrada.
                </p>
              )}
              {audit.map((a: any) => (
                <div key={a.id} style={{
                  fontSize: 11, padding: '8px 10px',
                  background: '#F9F9F7', borderRadius: 4,
                  borderLeft: `2px solid #ddd`,
                }}>
                  <span style={{ color: '#888' }}>
                    {new Date(a.changed_at).toLocaleDateString('pt-BR')}
                    {' · '}
                    {a.changer?.full_name ?? 'Sistema'}
                  </span>
                  <br />
                  <strong>{a.field_name}</strong>
                  {' '}
                  <span style={{ color: '#c0392b' }}>{a.old_value ?? '—'}</span>
                  {' → '}
                  <span style={{ color: '#27ae60' }}>{a.new_value ?? '—'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid #eee',
          flexShrink: 0,
        }}>
          {tab === 'comments' ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleComment()}
                placeholder="Adicionar comentário..."
                style={{ ...inputStyle, flex: 1 }}
              />
              <button
                onClick={handleComment}
                style={{
                  padding: '7px 14px',
                  background: frenteColor,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  fontSize: 11,
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                Enviar
              </button>
            </div>
          ) : canEdit ? (
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                width: '100%',
                padding: '10px',
                background: saving ? '#ccc' : BRAND.greenDark,
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 700,
                cursor: saving ? 'default' : 'pointer',
                letterSpacing: '.04em',
              }}
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          ) : (
            <p style={{ fontSize: 11, color: '#999', textAlign: 'center', margin: 0 }}>
              Você tem permissão somente de visualização.
            </p>
          )}
        </div>
      </div>
    </>
  )
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <div style={{ fontSize: 10, fontWeight: 700, color: '#888',
                textTransform: 'uppercase', letterSpacing: '.05em' }}>
    {children}
  </div>
)

const inputStyle: React.CSSProperties = {
  padding: '7px 10px',
  fontSize: 12,
  border: '1px solid #ddd',
  borderRadius: 4,
  outline: 'none',
  fontFamily: 'Arial, sans-serif',
  color: '#122A38',
  background: '#fff',
}

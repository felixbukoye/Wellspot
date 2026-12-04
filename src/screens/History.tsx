import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Sparkles, Trash2 } from 'lucide-react'
import { useApp } from '../store'
import { triageFromCase } from '../sola'
import { Disclaimer, EmptyState, Modal, UrgencyBadge } from '../ui'
import { fmtDate, isoDate } from '../lib'
import type { CaseRecord } from '../data'

function outcomeFor(c: CaseRecord) {
  if (c.level === 'emergency') return 'Emergency guidance viewed'
  if (c.level === 'self') return 'Self-care plan'
  return 'Booked'
}

export function History() {
  const { cases, setTriage, deleteCase, pushToast } = useApp()
  const navigate = useNavigate()
  const [deleteTarget, setDeleteTarget] = useState<CaseRecord | null>(null)
  const sorted = [...cases].sort((a, b) => b.createdAt - a.createdAt)

  function openCase(c: CaseRecord) {
    setTriage(triageFromCase(c))
    navigate('/app/check/result', { state: { from: 'history' } })
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteCase(deleteTarget.id)
    pushToast('Check deleted')
    setDeleteTarget(null)
  }

  return (
    <div className="mx-auto w-full max-w-[880px] flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <Link to="/app" className="icon-btn -ml-2" aria-label="Back to home">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </Link>
        <h1 className="h1">History</h1>
      </div>

      {sorted.length ? (
        <div className="card overflow-hidden">
          {sorted.map((c) => (
            <div key={c.id} className="flex items-center border-b border-line last:border-b-0 hover:bg-indigo-50 transition-colors">
              <button
                type="button"
                onClick={() => openCase(c)}
                className="flex-1 min-w-0 text-left p-4 md:p-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
              >
                <span className="flex-1 min-w-0">
                  <span className="label block">{c.complaint}</span>
                  <span className="caption text-ink-500 tnum block mt-0.5">{fmtDate(isoDate(new Date(c.createdAt)))}</span>
                </span>
                <span className="flex items-center gap-2 flex-wrap">
                  {c.level === 'unsure' ? (
                    <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium flex-none">
                      <Sparkles size={14} strokeWidth={1.75} />
                      Not sure
                    </span>
                  ) : (
                    <UrgencyBadge level={c.level} />
                  )}
                  <span className="inline-flex items-center h-7 px-3 rounded-full bg-indigo-50 text-indigo-700 caption font-medium flex-none">
                    {outcomeFor(c)}
                  </span>
                  <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500 flex-none" aria-hidden />
                </span>
              </button>
              <button type="button" className="icon-btn mr-3 md:mr-4 flex-none" aria-label={`Delete check: ${c.complaint}`} onClick={() => setDeleteTarget(c)}>
                <Trash2 size={18} strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            object="stethoscope"
            title="No checks yet"
            action={
              <Link to="/app/check" className="btn btn-primary">
                Check my symptoms
              </Link>
            }
          />
        </div>
      )}

      <Disclaimer />

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete this check?">
        {deleteTarget && <p className="body text-ink-600">{deleteTarget.complaint}, {fmtDate(isoDate(new Date(deleteTarget.createdAt)))}.</p>}
        <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setDeleteTarget(null)}>
            Keep it
          </button>
          <button type="button" className="btn btn-destructive flex-1" onClick={confirmDelete}>
            Delete check
          </button>
        </div>
      </Modal>
    </div>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, Sparkles } from 'lucide-react'
import { useApp } from '../store'
import { triageFromCase } from '../sola'
import { Disclaimer, EmptyState, UrgencyBadge } from '../ui'
import { fmtDate, isoDate } from '../lib'
import type { CaseRecord } from '../data'

export function History() {
  const { cases, setTriage } = useApp()
  const navigate = useNavigate()
  const sorted = [...cases].sort((a, b) => b.createdAt - a.createdAt)

  function openCase(c: CaseRecord) {
    setTriage(triageFromCase(c))
    navigate('/app/check/result')
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="h1">History</h1>

      {sorted.length ? (
        <div className="card overflow-hidden">
          {sorted.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openCase(c)}
              className="w-full text-left p-4 md:p-5 flex items-center gap-3 border-b border-line last:border-b-0 hover:bg-indigo-50 transition-colors"
            >
              <span className="flex-1 min-w-0">
                <span className="label block truncate">{c.complaint}</span>
                <span className="caption text-ink-500 tnum block mt-0.5">{fmtDate(isoDate(new Date(c.createdAt)))}</span>
              </span>
              {c.level === 'unsure' ? (
                <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium flex-none">
                  <Sparkles size={14} strokeWidth={1.75} />
                  Not sure
                </span>
              ) : (
                <UrgencyBadge level={c.level} />
              )}
              <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500 flex-none" />
            </button>
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            object="stethoscope"
            title="No checks yet."
            body="Your symptom checks will show up here."
            action={
              <Link to="/app/check" className="btn btn-primary">
                Check my symptoms
              </Link>
            }
          />
        </div>
      )}

      <Disclaimer />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { useApp } from '../store'
import { CLINIC_STATS, CLINIC_TODAY, KEMI_VISIT_ID, type ClinicRow } from '../data'
import { DataTable } from '../components'
import { StatusBadge, UrgencyBadge, todayLong } from '../ui'
import { cn } from '../lib'

type FilterId = 'all' | 'urgent' | 'checked_in'

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'checked_in', label: 'Checked in' },
]

export function ClinicDashboard() {
  const { approvedSummary, rowStatus } = useApp()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<FilterId>('all')

  const rows: ClinicRow[] = useMemo(
    () =>
      CLINIC_TODAY.map((r) => {
        const pinned = r.id === KEMI_VISIT_ID && Boolean(approvedSummary)
        return {
          ...r,
          status: rowStatus[r.id] ?? r.status,
          shared: pinned || Boolean(r.shared),
          level: pinned ? 'urgent' : r.level,
        }
      }),
    [approvedSummary, rowStatus],
  )

  const filtered = rows.filter((r) => {
    if (filter === 'urgent') return r.level === 'urgent'
    if (filter === 'checked_in') return r.status === 'checked_in'
    return true
  })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="h1">Today</h1>
        <p className="caption text-ink-500 mt-1">{todayLong()}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card p-6">
          <p className="caption text-ink-500">Today&rsquo;s visits</p>
          <p className="h2 tnum mt-1">{CLINIC_STATS.visits}</p>
        </div>
        <div className="card p-6">
          <p className="caption text-ink-500">Urgent flagged</p>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <p className="h2 tnum">{CLINIC_STATS.urgent}</p>
            <UrgencyBadge level="urgent" />
          </div>
        </div>
        <div className="card p-6">
          <p className="caption text-ink-500">No-shows this week</p>
          <p className="h2 tnum mt-1">{CLINIC_STATS.noShows}</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Filter visits">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn('chip', filter === f.id && 'chip-selected')}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <DataTable
            headers={['Time', 'Patient', 'Reason', 'Urgency', 'Status', 'Summary']}
            gridCols="88px 1.2fr 1.6fr 120px 130px 72px"
            rows={filtered.map((r) => {
              const pinned = r.id === KEMI_VISIT_ID && Boolean(approvedSummary)
              return {
                id: r.id,
                tone: pinned ? ('pin' as const) : undefined,
                cells: [
                  <span className="label tnum">{r.time}</span>,
                  <span className={cn('label truncate', pinned && 'text-indigo-900')}>{r.patient}</span>,
                  <span className="caption text-ink-600 truncate block">{r.reason}</span>,
                  r.level ? <UrgencyBadge level={r.level} /> : <span className="caption text-ink-500">None</span>,
                  <StatusBadge status={r.status} />,
                  r.shared ? (
                    <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center" title="Triage summary shared" aria-label="Triage summary shared">
                      <FileText size={16} strokeWidth={1.75} className="text-indigo-600" aria-hidden />
                    </span>
                  ) : (
                    <span aria-hidden />
                  ),
                ],
              }
            })}
            onRowClick={(id) => navigate(`/clinic/visit/${id}`)}
          />
        </div>
        <p className="caption text-ink-500 mt-3">Open a row to see the visit.</p>
      </div>
    </div>
  )
}

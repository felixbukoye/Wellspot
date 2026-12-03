import { useState } from 'react'
import { useApp } from '../store'
import { Button, CareRow, SidePanel, StatusBadge, UrgencyBadge, todayLong } from '../ui'
import { DataTable } from '../components'
import { CLINIC_STATS, CLINIC_TODAY, KEMI_VISIT_ID, type ClinicRow, type TriageSummary } from '../data'

export function ClinicDashboard() {
  const { approvedSummary, rowStatus, setRowStatus, pushToast } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)

  const rows: ClinicRow[] = CLINIC_TODAY.map((r) => ({ ...r, status: rowStatus[r.id] ?? r.status }))
  const open = rows.find((r) => r.id === openId) ?? null

  function checkIn(r: ClinicRow) {
    setRowStatus(r.id, 'checked_in')
    pushToast('Checked in')
    setOpenId(null)
  }

  function complete(r: ClinicRow) {
    setRowStatus(r.id, 'completed')
    pushToast('Visit completed')
    setOpenId(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="h1">Today</h1>
        <p className="caption text-ink-500 mt-1">{todayLong()}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card p-6">
          <p className="caption text-ink-500">Visits today</p>
          <p className="h2 tnum mt-1">{CLINIC_STATS.visits}</p>
        </div>
        <div className="card p-6">
          <p className="caption text-ink-500">Urgent flagged</p>
          <p className="h2 tnum mt-1">{CLINIC_STATS.urgent}</p>
        </div>
        <div className="card p-6">
          <p className="caption text-ink-500">No-shows this week</p>
          <p className="h2 tnum mt-1">{CLINIC_STATS.noShows}</p>
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Schedule</h2>
        <div className="mt-2">
          <DataTable
            headers={['Time', 'Patient', 'Reason', 'Status']}
            gridCols="88px 1fr 1.4fr 150px"
            rows={rows.map((r) => ({
              id: r.id,
              cells: [
                <span className="label tnum">{r.time}</span>,
                <span className="label truncate">{r.patient}</span>,
                <span className="caption text-ink-600 truncate block">{r.reason}</span>,
                r.level ? <UrgencyBadge level={r.level} /> : <StatusBadge status={r.status} />,
              ],
            }))}
            onRowClick={setOpenId}
          />
        </div>
        <p className="caption text-ink-500 mt-3">Tap a row to open the visit.</p>
      </div>

      <SidePanel open={Boolean(open)} onClose={() => setOpenId(null)} title="Visit">
        {open && (
          <VisitPanel
            visit={open}
            summary={open.id === KEMI_VISIT_ID ? approvedSummary : null}
            onCheckIn={() => checkIn(open)}
            onComplete={() => complete(open)}
          />
        )}
      </SidePanel>
    </div>
  )
}

function VisitPanel({
  visit,
  summary,
  onCheckIn,
  onComplete,
}: {
  visit: ClinicRow
  summary: TriageSummary | null
  onCheckIn: () => void
  onComplete: () => void
}) {
  return (
    <div className="flex flex-col gap-5 pt-1">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="h3">{visit.patient}</p>
          <p className="caption text-ink-500 tnum mt-0.5">Today, {visit.time}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {visit.level && <UrgencyBadge level={visit.level} />}
          <StatusBadge status={visit.status} />
        </div>
      </div>

      <div>
        <p className="caption text-ink-500">Reason</p>
        <p className="body mt-1">{visit.reason}</p>
      </div>

      <div>
        <p className="label mb-2">Symptom summary</p>
        {summary ? (
          <div className="rounded-card bg-indigo-50 p-5">
            <div className="flex items-center gap-2 flex-wrap">
              <UrgencyBadge level={summary.level} />
            </div>
            {summary.complaint && <p className="body mt-3">{summary.complaint}</p>}
            {summary.answers.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {summary.answers.map((a, i) => (
                  <span key={`${a}-${i}`} className="chip chip-sm bg-surface text-ink-600">
                    {a}
                  </span>
                ))}
              </div>
            )}
            {summary.care.length > 0 && (
              <div className="flex flex-col gap-3 mt-4">
                {summary.care.map((c) => (
                  <CareRow key={c.label} icon={c.icon} label={c.label} />
                ))}
              </div>
            )}
            <p className="caption text-ink-500 mt-4">Shared from Kemi's symptom check.</p>
          </div>
        ) : (
          <div className="card p-5">
            <p className="body text-ink-600">No symptom summary shared yet.</p>
          </div>
        )}
      </div>

      {visit.status === 'booked' && (
        <Button variant="secondary" onClick={onCheckIn}>
          Check in
        </Button>
      )}
      {visit.status === 'checked_in' && (
        <Button variant="primary" onClick={onComplete}>
          Complete
        </Button>
      )}
      {visit.status === 'completed' && <p className="caption text-ink-600">Visit completed.</p>}
    </div>
  )
}

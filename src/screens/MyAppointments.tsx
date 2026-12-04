import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../store'
import { clinicById, type Appointment } from '../data'
import { EmptyState, Modal, StatusBadge } from '../ui'
import { fmtDate, fmtDayNum, fmtMonth, isoDate, slotToMin } from '../lib'

export function MyAppointments() {
  const { appointments, updateAppointment, pushToast } = useApp()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)

  const todayIso = isoDate(new Date())
  const { upcoming, past } = useMemo(() => {
    const isUpcoming = (a: Appointment) => (a.status === 'booked' || a.status === 'checked_in') && a.date >= todayIso
    const upcoming = appointments.filter(isUpcoming).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : slotToMin(a.time) - slotToMin(b.time)))
    const past = appointments.filter((a) => !isUpcoming(a)).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : slotToMin(b.time) - slotToMin(a.time)))
    return { upcoming, past }
  }, [appointments, todayIso])

  const list = tab === 'upcoming' ? upcoming : past

  function confirmCancel() {
    if (!cancelTarget) return
    updateAppointment(cancelTarget.id, { status: 'cancelled' })
    pushToast('Appointment cancelled')
    setCancelTarget(null)
  }

  return (
    <div className="mx-auto w-full max-w-[880px] flex flex-col gap-5">
      <h1 className="h1">Appointments</h1>

      <div className="inline-flex bg-surface-soft rounded-full p-1 self-start" role="tablist" aria-label="Appointment lists">
        {(
          [
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'past', label: 'Past' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`h-10 px-5 rounded-full caption font-medium transition-colors ${tab === t.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 && tab === 'upcoming' ? (
        <div className="card">
          <EmptyState
            object="calendar"
            title="No upcoming visits"
            action={
              <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/app/check" className="btn btn-secondary">
                  Check symptoms
                </Link>
                <Link to="/app/care" className="btn btn-primary">
                  Find care
                </Link>
              </div>
            }
          />
        </div>
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState object="heart" title="No past visits" body="Finished visits will show up here." />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((a) => {
            const clinic = clinicById(a.clinicId)
            const cancelled = a.status === 'cancelled'
            return (
              <div key={a.id} className="relative bg-surface-soft rounded-card p-4 md:p-5">
                <div className="flex items-start gap-4">
                  <span className="w-16 h-16 rounded-tile bg-indigo-50 grid place-items-center flex-none" aria-hidden>
                    <span className="text-center leading-none">
                      <span className="h2 tnum block text-indigo-900">{fmtDayNum(a.date)}</span>
                      <span className="caption text-indigo-700 block mt-1">{fmtMonth(a.date)}</span>
                    </span>
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="h3 truncate">{clinic?.name}</h3>
                        <p className="caption text-ink-500 mt-0.5 tnum">
                          {a.doctor} · {a.time}
                        </p>
                      </div>
                      <StatusBadge status={a.status} label={a.status === 'booked' || a.status === 'checked_in' ? 'Upcoming' : undefined} />
                    </div>
                  </div>
                </div>
                {!cancelled && (
                  <div className="relative z-10 flex flex-wrap gap-2 mt-4">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => navigate(a.status === 'booked' ? `/app/care/${a.clinicId}/book?reschedule=${a.id}` : `/app/care/${a.clinicId}/book`)}
                    >
                      Reschedule
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => setCancelTarget(a)}>
                      Cancel
                    </button>
                  </div>
                )}
                <Link to={`/app/appointments/${a.id}`} className="absolute inset-0 rounded-card" aria-label={`View details for ${clinic?.name}, ${fmtDate(a.date)} ${a.time}`} />
              </div>
            )
          })}
        </div>
      )}

      <Modal open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} title="Cancel this appointment?">
        {cancelTarget && (
          <p className="body text-ink-600">
            {clinicById(cancelTarget.clinicId)?.name}, {fmtDate(cancelTarget.date)}, {cancelTarget.time}.
          </p>
        )}
        <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setCancelTarget(null)}>
            Keep it
          </button>
          <button type="button" className="btn btn-destructive flex-1" onClick={confirmCancel}>
            Cancel appointment
          </button>
        </div>
      </Modal>
    </div>
  )
}

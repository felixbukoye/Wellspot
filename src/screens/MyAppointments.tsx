import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarPlus, MapPin } from 'lucide-react'
import { useApp } from '../store'
import { clinicById, type Appointment } from '../data'
import { ClinicLogo, ReminderModal } from '../components'
import { EmptyState, Modal, StatusBadge } from '../ui'
import { cn, fmtDate, fmtPrice, isoDate, slotToMin } from '../lib'

export function MyAppointments() {
  const { appointments, updateAppointment, pushToast } = useApp()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [detail, setDetail] = useState<Appointment | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)
  const [reminderFor, setReminderFor] = useState<Appointment | null>(null)

  const visitParam = params.get('visit')
  useEffect(() => {
    if (!visitParam) return
    const target = appointments.find((a) => a.id === visitParam)
    if (target) setDetail(target)
    setParams({}, { replace: true })
  }, [visitParam, appointments, setParams])

  const todayIso = isoDate(new Date())
  const { upcoming, past } = useMemo(() => {
    const upcoming = appointments
      .filter((a) => (a.status === 'booked' || a.status === 'checked_in') && a.date >= todayIso)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : slotToMin(a.time) - slotToMin(b.time)))
    const past = appointments
      .filter((a) => !((a.status === 'booked' || a.status === 'checked_in') && a.date >= todayIso))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : slotToMin(b.time) - slotToMin(a.time)))
    return { upcoming, past }
  }, [appointments, todayIso])

  const list = tab === 'upcoming' ? upcoming : past

  function confirmCancel() {
    if (!cancelTarget) return
    updateAppointment(cancelTarget.id, { status: 'cancelled' })
    pushToast('Visit cancelled')
    setCancelTarget(null)
    setDetail(null)
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="h1">My appointments</h1>

      <div className="inline-flex bg-surface-soft rounded-full p-1 self-start" role="tablist" aria-label="Appointment lists">
        {(
          [
            { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
            { id: 'past', label: `Past (${past.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn('h-10 px-4 rounded-full caption font-medium transition-colors', tab === t.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 && tab === 'upcoming' ? (
        <div className="card">
          <EmptyState
            object="calendar"
            title="No upcoming visits."
            body="Book a clinic when you are ready."
            action={
              <Link to="/app/care" className="btn btn-primary">
                Find care
              </Link>
            }
          />
        </div>
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState object="heart" title="Nothing in the past yet." body="Your finished visits will show up here." />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((a) => {
            const clinic = clinicById(a.clinicId)
            return (
              <div key={a.id} className="card p-5 md:p-6">
                <div className="flex items-start gap-4">
                  <button type="button" onClick={() => setDetail(a)} className="flex gap-4 items-start text-left flex-1 min-w-0">
                    <ClinicLogo id={a.clinicId} />
                    <div className="min-w-0">
                      <h3 className="h3 truncate">{clinic?.name}</h3>
                      <p className="caption text-ink-500 mt-0.5 flex items-center gap-1">
                        <MapPin size={14} strokeWidth={1.75} className="flex-none" />
                        {clinic?.area}
                      </p>
                    </div>
                  </button>
                  <StatusBadge status={a.status} />
                </div>
                <p className="body tnum mt-3">
                  {fmtDate(a.date)}, {a.time} · {a.doctor}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {a.status === 'booked' && (
                    <>
                      <button type="button" className="btn btn-compact btn-secondary" onClick={() => navigate(`/app/care/${a.clinicId}/book?reschedule=${a.id}`)}>
                        Reschedule
                      </button>
                      <button type="button" className="btn btn-compact btn-destructive" onClick={() => setCancelTarget(a)}>
                        Cancel
                      </button>
                      {!a.reminder && (
                        <button type="button" className="btn btn-compact btn-ghost" onClick={() => setReminderFor(a)}>
                          <CalendarPlus size={16} strokeWidth={1.75} />
                          Add reminder
                        </button>
                      )}
                    </>
                  )}
                  {a.status === 'checked_in' && <p className="caption text-ink-600">You are checked in. Wait for your turn.</p>}
                  {(a.status === 'completed' || a.status === 'cancelled' || a.status === 'no_show') && (
                    <Link to={`/app/care/${a.clinicId}/book`} className="btn btn-compact btn-secondary">
                      Book again
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} title="Cancel this visit?">
        {cancelTarget && (
          <p className="body text-ink-600">
            {clinicById(cancelTarget.clinicId)?.name}, {fmtDate(cancelTarget.date)} {cancelTarget.time}.
          </p>
        )}
        <div className="flex gap-3 mt-6">
          <button type="button" className="btn btn-destructive flex-1" onClick={confirmCancel}>
            Cancel visit
          </button>
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setCancelTarget(null)}>
            Keep visit
          </button>
        </div>
      </Modal>

      <AppointmentDetailSheet
        appt={detail}
        onClose={() => setDetail(null)}
        onReminder={() => {
          const target = detail
          setDetail(null)
          setReminderFor(target)
        }}
        onReschedule={() => {
          if (detail) navigate(`/app/care/${detail.clinicId}/book?reschedule=${detail.id}`)
          setDetail(null)
        }}
        onCancel={() => {
          setCancelTarget(detail)
          setDetail(null)
        }}
      />

      <ReminderModal
        open={Boolean(reminderFor)}
        onClose={() => setReminderFor(null)}
        initialTitle={reminderFor ? `${clinicById(reminderFor.clinicId)?.name}, ${fmtDate(reminderFor.date)} ${reminderFor.time}` : ''}
        onSet={() => {
          if (reminderFor) updateAppointment(reminderFor.id, { reminder: true })
        }}
      />
    </div>
  )
}

function AppointmentDetailSheet({
  appt,
  onClose,
  onReminder,
  onReschedule,
  onCancel,
}: {
  appt: Appointment | null
  onClose: () => void
  onReminder: () => void
  onReschedule: () => void
  onCancel: () => void
}) {
  if (!appt) return null
  const clinic = clinicById(appt.clinicId)
  return (
    <Modal open onClose={onClose} title="Visit details">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClinicLogo id={appt.clinicId} />
          <div>
            <p className="h3">{clinic?.name}</p>
            <p className="caption text-ink-500">{clinic?.area}</p>
          </div>
        </div>
        <StatusBadge status={appt.status} />
      </div>
      <div className="mt-4">
        <Row label="Doctor" value={appt.doctor} />
        <Row label="Day" value={fmtDate(appt.date)} />
        <Row label="Time" value={appt.time} />
        <Row label="Reason" value={appt.reason} />
        <Row label="Price" value={fmtPrice(appt.price)} last />
      </div>
      {appt.status === 'booked' && (
        <div className="flex flex-col gap-2 mt-6">
          <button type="button" className="btn btn-secondary w-full" onClick={onReminder}>
            Set reminder
          </button>
          <button type="button" className="btn btn-ghost w-full" onClick={onReschedule}>
            Reschedule
          </button>
          <button type="button" className="btn btn-destructive w-full" onClick={onCancel}>
            Cancel booking
          </button>
        </div>
      )}
    </Modal>
  )
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${last ? '' : 'border-b border-line'}`}>
      <span className="caption text-ink-500">{label}</span>
      <span className="label text-right tnum">{value}</span>
    </div>
  )
}

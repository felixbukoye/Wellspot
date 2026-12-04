import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, MessageSquare, Phone } from 'lucide-react'
import { useApp } from '../store'
import { clinicById } from '../data'
import { Modal, StatusBadge, UrgencyBadge } from '../ui'
import { StaticMap, useClickAway } from '../booking'
import { cn, fmtDate, fmtPrice, isoDate } from '../lib'

export function AppointmentDetails() {
  const { apptId } = useParams()
  const navigate = useNavigate()
  const { appointments, approvedSummary, updateAppointment, pushToast } = useApp()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useClickAway(() => setMenuOpen(false))

  const appt = appointments.find((a) => a.id === apptId)
  if (!appt) return <Navigate to="/app/appointments" replace />
  const clinic = clinicById(appt.clinicId)
  const summary = appt.shared ? approvedSummary : null
  const cancelled = appt.status === 'cancelled'
  const payment = appt.payment ?? 'at_clinic'

  function confirmCancel() {
    updateAppointment(appt!.id, { status: 'cancelled' })
    pushToast('Appointment cancelled')
    setCancelOpen(false)
    navigate('/app/appointments')
  }

  return (
    <div className="mx-auto w-full max-w-[880px] flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <Link to="/app/appointments" className="icon-btn flex-none" aria-label="Back to appointments">
            <ArrowLeft size={20} strokeWidth={1.75} />
          </Link>
          <h1 className="h1 truncate">Appointment details</h1>
        </div>
        <StatusBadge status={appt.status} label={appt.status === 'booked' || appt.status === 'checked_in' ? 'Upcoming' : undefined} />
      </div>

      <section className="card p-5 md:p-6">
        <div>
          <Row label="Clinic" value={clinic?.name ?? ''} />
          <Row label="Doctor" value={appt.doctor} />
          <Row label="Date" value={fmtDate(appt.date)} />
          <Row label="Time" value={appt.time} />
          <Row label="Address" value={clinic?.address ?? ''} />
        </div>
        {clinic && (
          <div className="relative mt-4">
            <StaticMap clinics={[clinic]} className="h-44" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-surface caption font-medium shadow-e2">
              <MapPin size={14} strokeWidth={1.75} className="text-indigo-600" aria-hidden />
              {clinic.area}
            </span>
          </div>
        )}
        <div className="mt-1">
          <Row label="Fee" value={fmtPrice(appt.price)} />
          <div className="flex items-center justify-between gap-3 py-3 border-b border-line last:border-b-0">
            <span className="caption text-ink-500">Payment</span>
            <span
              className={cn(
                'inline-flex items-center h-7 px-3 rounded-full caption font-medium',
                payment === 'paid' && 'bg-[#E8F7EE] text-[#0B6B38]',
                payment === 'pending' && 'bg-[#FFF6E5] text-[#B54708]',
                payment === 'at_clinic' && 'bg-indigo-50 text-indigo-700',
              )}
            >
              {payment === 'paid' ? 'Paid' : payment === 'pending' ? 'Pending' : 'Pay at clinic'}
            </span>
          </div>
        </div>
      </section>

      {summary && (
        <section className="card p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="h3 mr-auto">Shared summary</h2>
            <UrgencyBadge level={summary.level} />
            <span className="inline-flex items-center h-7 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium">Shared with clinic</span>
          </div>
          <p className="body mt-3">{summary.complaint}</p>
          <ul className="flex flex-col gap-2 mt-3">
            {summary.answers.map((a, i) => (
              <li key={`${a}-${i}`} className="body text-ink-600 flex items-start gap-2">
                <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2.5 flex-none" />
                {a}
              </li>
            ))}
          </ul>
          <p className="caption text-ink-500 mt-3 tnum">Approved {fmtDate(isoDate(new Date(summary.approvedAt)))}</p>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="grid sm:grid-cols-2 gap-3">
          {!cancelled && (
            <button type="button" className="btn btn-secondary" onClick={() => navigate(`/app/care/${appt.clinicId}/book?reschedule=${appt.id}`)}>
              Reschedule
            </button>
          )}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic?.address ?? clinic?.name ?? '')}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
          >
            Directions
          </a>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="relative" ref={menuRef}>
            <button type="button" className="btn btn-secondary w-full" aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen((v) => !v)}>
              <MessageSquare size={18} strokeWidth={1.75} aria-hidden />
              Contact clinic
            </button>
            {menuOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-surface rounded-card shadow-e2 p-2 z-20 anim-pop" role="menu" aria-label="Contact options">
                <button
                  type="button"
                  role="menuitem"
                  className="w-full h-11 px-4 rounded-full flex items-center gap-3 label hover:bg-indigo-50 transition-colors"
                  onClick={() => {
                    setMenuOpen(false)
                    pushToast(`Calling ${clinic?.name ?? 'the clinic'}`)
                  }}
                >
                  <Phone size={18} strokeWidth={1.75} className="text-indigo-600 flex-none" aria-hidden />
                  Call
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="w-full h-11 px-4 rounded-full flex items-center gap-3 label hover:bg-indigo-50 transition-colors"
                  onClick={() => {
                    setMenuOpen(false)
                    pushToast('Message sent')
                  }}
                >
                  <MessageSquare size={18} strokeWidth={1.75} className="text-indigo-600 flex-none" aria-hidden />
                  Message
                </button>
              </div>
            )}
          </div>
          {!cancelled && (
            <button type="button" className="btn btn-destructive" onClick={() => setCancelOpen(true)}>
              Cancel appointment
            </button>
          )}
        </div>
      </section>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel this appointment?">
        <p className="body text-ink-600">
          {clinic?.name}, {fmtDate(appt.date)}, {appt.time}.
        </p>
        <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setCancelOpen(false)}>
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-3 border-b border-line">
      <span className="caption text-ink-500 pt-0.5 flex-none">{label}</span>
      <span className="label text-right">{value}</span>
    </div>
  )
}

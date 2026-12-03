import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useApp } from '../store'
import { clinicById } from '../data'
import { Button, Disclaimer, EmergencyBanner, Modal, Stepper } from '../ui'
import { DateStrip, SlotGrid } from '../components'
import { addDays, cn, fmtDate, fmtPrice, isoDate, slotToMin } from '../lib'

const REASONS = ['New problem', 'Follow up', 'Test results', 'Second opinion']

export function BookAppointment() {
  const { clinicId } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { appointments, addAppointment, updateAppointment, pushToast, triage, bookKemiSlot } = useApp()
  const clinic = clinicById(clinicId ?? '')
  const rescheduleId = params.get('reschedule')
  const existing = rescheduleId ? appointments.find((a) => a.id === rescheduleId) : null

  const [date, setDate] = useState(existing?.date ?? isoDate(new Date()))
  const [time, setTime] = useState('')
  const [doctor, setDoctor] = useState(existing?.doctor ?? clinic?.doctors[0]?.name ?? '')
  const [reason, setReason] = useState(existing?.reason ?? '')
  const [calendarOpen, setCalendarOpen] = useState(false)

  if (!clinic) return <Navigate to="/app/care" replace />

  const chosen = clinic.doctors.find((d) => d.name === doctor) ?? clinic.doctors[0]
  const price = chosen?.specialist && clinic.specialistPrice ? clinic.specialistPrice : clinic.price
  const step = time ? 3 : 2
  const monthLabel = new Date(date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

  function confirm() {
    if (!time) return
    if (existing) {
      updateAppointment(existing.id, { date, time, doctor, reason: reason || existing.reason, price })
      pushToast('Visit moved')
      navigate('/app/appointments')
      return
    }
    /* Booking Kemi's today 4:30 pm slot after a check attaches the approved triage summary for the clinic side */
    const isKemiSlot = clinic!.id === 'lekki-family' && date === isoDate(new Date()) && time === '4:30 pm' && triage && triage.level !== 'unsure'
    if (isKemiSlot) {
      const id = bookKemiSlot({
        level: triage!.level as 'urgent' | 'soon' | 'self' | 'emergency',
        complaint: triage!.complaint,
        answers: triage!.answers,
        care: triage!.care,
        approvedAt: Date.now(),
      })
      navigate(`/app/booked/${id}`)
      return
    }
    const id = Math.random().toString(36).slice(2, 10)
    addAppointment({
      id,
      clinicId: clinic!.id,
      doctor,
      date,
      time,
      reason: reason || 'New problem',
      price,
      status: 'booked',
      reminder: false,
      createdAt: Date.now(),
    })
    navigate(`/app/booked/${id}`)
  }

  const days = Array.from({ length: 28 }, (_, i) => addDays(new Date(), i))

  return (
    <div className="flex flex-col gap-5">
      <EmergencyBanner />
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="h1">{existing ? 'Reschedule visit' : 'Book appointment'}</h1>
        <Link to={`/app/care/${clinic.id}`} className="caption text-indigo-700 hidden md:block">
          Back to clinic
        </Link>
      </div>

      <Stepper step={step} total={3} caption={`Step ${step} of 3`} />

      <div className="card p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="h3">Pick a day</h2>
          <button type="button" className="btn btn-compact btn-ghost" onClick={() => setCalendarOpen(true)}>
            Full calendar
          </button>
        </div>
        <div className="mt-4">
          <DateStrip value={date} onChange={(iso) => { setDate(iso); setTime('') }} />
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Pick a time</h2>
        <p className="caption text-ink-500 tnum mt-1">{fmtDate(date)}</p>
        <div className="mt-4">
          <SlotGrid clinicId={clinic.id} date={date} value={time} onChange={setTime} />
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Doctor</h2>
        <div className="flex flex-wrap gap-2 mt-4">
          {clinic.doctors.map((d) => (
            <button key={d.name} type="button" onClick={() => setDoctor(d.name)} aria-pressed={doctor === d.name} className={cn('chip', doctor === d.name && 'chip-selected')}>
              {d.name}
            </button>
          ))}
        </div>
        <p className="caption text-ink-500 mt-2">{chosen?.role}</p>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Reason</h2>
        <div className="flex flex-wrap gap-2 mt-4">
          {REASONS.map((r) => (
            <button key={r} type="button" onClick={() => setReason(r)} aria-pressed={reason === r} className={cn('chip', reason === r && 'chip-selected')}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Summary</h2>
        <div className="mt-4">
          <SummaryRow label="Clinic" value={clinic.name} />
          <SummaryRow label="Doctor" value={doctor} />
          <SummaryRow label="Day" value={fmtDate(date)} />
          <SummaryRow label="Time" value={time || 'Pick a time'} />
          <SummaryRow label="Reason" value={reason || 'New problem'} />
          <SummaryRow label="Price" value={fmtPrice(price)} last />
        </div>
        <Button variant="primary" full className="mt-6" disabled={!time} onClick={confirm}>
          {existing ? 'Confirm new time' : 'Confirm booking'}
        </Button>
      </div>

      <Link to={`/app/care/${clinic.id}`} className="btn btn-ghost self-start">
        Cancel
      </Link>

      <Disclaimer />

      <Modal open={calendarOpen} onClose={() => setCalendarOpen(false)} title="Full calendar">
        <p className="caption text-ink-500">{monthLabel}</p>
        <div className="grid grid-cols-7 gap-1.5 mt-3">
          {days.map((d) => {
            const iso = isoDate(d)
            const sel = iso === date
            return (
              <button
                key={iso}
                type="button"
                onClick={() => {
                  setDate(iso)
                  setTime('')
                  setCalendarOpen(false)
                }}
                aria-pressed={sel}
                className={cn(
                  'h-11 rounded-xl caption tnum transition-colors',
                  sel ? 'bg-indigo-600 text-white' : 'bg-surface-soft text-ink-600 hover:bg-indigo-50',
                )}
              >
                {d.getDate()}
              </button>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}

function SummaryRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={cn('flex items-center justify-between py-3', !last && 'border-b border-line')}>
      <span className="caption text-ink-500">{label}</span>
      <span className="label text-right tnum">{value}</span>
    </div>
  )
}

function slotOrder(t: string) {
  return slotToMin(t)
}
void slotOrder

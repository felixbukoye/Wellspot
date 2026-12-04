import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { CalendarPlus, Check, CheckCircle2, Download, ExternalLink } from 'lucide-react'
import { useApp } from '../store'
import { clinicById } from '../data'
import { Button, Disclaimer, Object3D, Switch } from '../ui'
import { cn, fmtPrice } from '../lib'

const BRING_ITEMS = ['ID', 'List of current medicines', 'Past test results']

export function BookedSuccess() {
  const { apptId } = useParams()
  const { appointments, updateAppointment, pushToast } = useApp()
  const [checked, setChecked] = useState<string[]>(BRING_ITEMS)
  const appt = appointments.find((a) => a.id === apptId)
  if (!appt) return <Navigate to="/app/appointments" replace />
  const clinic = clinicById(appt.clinicId)
  const paid = appt.payment === 'paid'
  const shared = appt.shared === true

  function downloadCalendar() {
    const dt = appt!.date.replace(/-/g, '') + 'T' + to24h(appt!.time)
    const endHour = to24h(appt!.time).slice(0, 2)
    const end = appt!.date.replace(/-/g, '') + `T${endHour}:45:00`
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wellspot//EN',
      'BEGIN:VEVENT',
      `SUMMARY:Visit to ${clinic?.name ?? 'clinic'}`,
      `DTSTART:${dt}:00`,
      `DTEND:${end}`,
      `LOCATION:${clinic?.address ?? ''}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const blob = new Blob([ics], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wellspot-visit.ics'
    a.click()
    URL.revokeObjectURL(url)
    pushToast('Calendar file downloaded')
  }

  return (
    <div className="flex flex-col items-center text-center max-w-[520px] mx-auto">
      <div className="relative mt-2">
        <Object3D name="calendar" size={150} />
        <span className="absolute -bottom-1 -right-1 w-11 h-11 rounded-full bg-indigo-600 text-white grid place-items-center ring-4 ring-canvas" aria-hidden>
          <Check size={22} strokeWidth={2} />
        </span>
      </div>

      <h1 className="h1 mt-4">You&rsquo;re booked</h1>

      <div className="card w-full mt-6 p-5 md:p-6 text-left">
        <Row label="Day and time" value={`${fmtWhen(appt.date)}, ${appt.time}`} />
        <Row label="Clinic" value={clinic?.name ?? ''} />
        <Row label="Doctor" value={appt.doctor} />
        <Row label="Address" value={clinic?.address ?? ''} />
        <Row
          label="Price"
          value={`${fmtPrice(appt.price)} · ${paid ? 'Paid' : 'Pay at clinic'}`}
          last
        />
      </div>

      {shared && (
        <p className="body text-ink-600 flex items-center gap-2 mt-4 self-start">
          <CheckCircle2 size={18} strokeWidth={1.75} className="text-care flex-none" aria-hidden />
          Summary shared with the clinic
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
        <Button variant="secondary" full className="sm:flex-1" onClick={downloadCalendar}>
          <Download size={18} strokeWidth={1.75} />
          Add to calendar
        </Button>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic?.address ?? clinic?.name ?? '')}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary w-full sm:flex-1"
        >
          <ExternalLink size={18} strokeWidth={1.75} />
          Get directions
        </a>
      </div>

      <div className="card w-full mt-5 p-5 text-left">
        <h2 className="h3">What to bring</h2>
        <div className="flex flex-col gap-1 mt-2">
          {BRING_ITEMS.map((item) => {
            const done = checked.includes(item)
            return (
              <button
                key={item}
                type="button"
                onClick={() => setChecked((c) => (done ? c.filter((x) => x !== item) : [...c, item]))}
                aria-pressed={done}
                className="flex items-center gap-3 h-11 rounded-full px-2 hover:bg-indigo-50 transition-colors text-left"
              >
                <span
                  className={cn(
                    'w-6 h-6 rounded-md grid place-items-center border flex-none transition-colors',
                    done ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-surface border-line text-transparent',
                  )}
                  aria-hidden
                >
                  <Check size={14} strokeWidth={2.5} />
                </span>
                <span className="body">{item}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card w-full mt-3 p-5 flex items-center gap-3 text-left">
        <span className="w-10 h-10 rounded-tile bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
          <CalendarPlus size={20} strokeWidth={1.75} />
        </span>
        <p className="label flex-1">Remind me 1 hour before</p>
        <Switch
          on={appt.reminder}
          label="Remind me 1 hour before"
          onChange={() => {
            updateAppointment(appt.id, { reminder: !appt.reminder })
            pushToast(!appt.reminder ? 'Reminder set' : 'Reminder removed')
          }}
        />
      </div>

      <Link to={`/app/appointments/${appt.id}`} className="btn btn-primary w-full mt-6">
        View appointment
      </Link>
      <Link to="/app" className="btn btn-ghost mt-2">
        Back to home
      </Link>

      <Disclaimer className="mt-4" />
    </div>
  )
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 py-3', !last && 'border-b border-line')}>
      <span className="caption text-ink-500 pt-0.5 flex-none">{label}</span>
      <span className="label text-right">{value}</span>
    </div>
  )
}

function to24h(t: string) {
  const [hm, ap] = t.split(' ')
  const [h, m] = hm.split(':').map(Number)
  const hh = (h % 12) + (ap === 'pm' ? 12 : 0)
  return `${String(hh).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function fmtWhen(iso: string) {
  const today = new Date()
  const d = new Date(iso)
  const same = d.toDateString() === today.toDateString()
  if (same) return 'Today'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

import { Link } from 'react-router-dom'
import { AlertOctagon, AlarmClock, ArrowRight, CalendarDays, Leaf, MapPin, Sparkles } from 'lucide-react'
import { useApp } from '../store'
import { ClinicCard } from '../components'
import { CLINICS } from '../data'
import { fmtDate, isoDate, slotToMin } from '../lib'
import { greeting, todayLong, Object3D } from '../ui'

const TILES = [
  { to: '/app/care', label: 'Find care', icon: MapPin },
  { to: '/app/reminders', label: 'Reminders', icon: AlarmClock },
  { to: '/app/check', label: 'Sola', icon: Sparkles },
  { to: '/app/emergency', label: 'Emergency', icon: AlertOctagon, danger: true },
]

export function Home() {
  const { session, appointments, reminders } = useApp()
  const todayIso = isoDate(new Date())
  const upcoming = appointments
    .filter((a) => (a.status === 'booked' || a.status === 'checked_in') && a.date >= todayIso)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : slotToMin(a.time) - slotToMin(b.time)))
  const next = upcoming[0]
  const nextClinic = next ? CLINICS.find((c) => c.id === next.clinicId) : null
  const activeReminder = reminders.find((r) => r.on)
  const nearby = [...CLINICS].sort((a, b) => a.distanceMin - b.distanceMin).slice(0, 2)
  const first = session?.name.split(' ')[0]

  return (
    <div className="flex flex-col gap-6">
      <div className="hidden md:block">
        <h1 className="h1">
          {greeting()}, {first}
        </h1>
        <p className="caption text-ink-500 mt-1">{todayLong()}</p>
      </div>

      <div className="grad rounded-card p-6 md:p-8 flex items-center gap-6">
        <div className="flex-1">
          <p className="h2 text-white">Not feeling right?</p>
          <p className="body text-white mt-1 max-w-[40ch]">Describe what you feel and Sola sorts it in about two minutes.</p>
          <Link to="/app/check" className="btn btn-on-gradient mt-5">
            Check symptoms
          </Link>
        </div>
        <Object3D name="stethoscope" size={140} className="hidden sm:block flex-none" />
      </div>

      {next && nextClinic && (
        <Link to="/app/appointments" className="card p-5 md:p-6 flex items-center gap-4">
          <span className="w-11 h-11 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none">
            <CalendarDays size={20} strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="caption text-ink-500">Next visit</p>
            <p className="label tnum mt-0.5">
              {fmtDate(next.date)}, {next.time}
            </p>
            <p className="caption text-ink-600 mt-0.5 truncate">
              {nextClinic.name} · {next.doctor}
            </p>
          </div>
          <ArrowRight size={18} strokeWidth={1.75} className="text-ink-500 flex-none" />
        </Link>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {TILES.map((t) => (
          <Link key={t.label} to={t.to} className="card p-4 md:p-5 flex items-center gap-3">
            <span className={`w-10 h-10 rounded-xl grid place-items-center flex-none ${t.danger ? 'bg-danger-tint text-danger' : 'bg-indigo-50 text-indigo-600'}`}>
              <t.icon size={20} strokeWidth={1.75} />
            </span>
            <span className="label">{t.label}</span>
          </Link>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="h2">Nearby clinics</h2>
          <Link to="/app/care" className="btn btn-compact btn-ghost">
            See all
          </Link>
        </div>
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          {nearby.map((c) => (
            <ClinicCard key={c.id} clinic={c} />
          ))}
        </div>
      </div>

      {activeReminder && (
        <Link to="/app/reminders" className="card p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none">
            <AlarmClock size={20} strokeWidth={1.75} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="label truncate">{activeReminder.title}</p>
            <p className="caption text-ink-500 tnum mt-0.5">
              {activeReminder.repeat} · {activeReminder.time}
            </p>
          </div>
          <ArrowRight size={18} strokeWidth={1.75} className="text-ink-500 flex-none" />
        </Link>
      )}

      <div className="card p-5 flex items-center gap-4">
        <span className="w-11 h-11 rounded-full bg-care-tint grid place-items-center text-care flex-none">
          <Leaf size={20} strokeWidth={1.75} />
        </span>
        <p className="body text-ink-600">Sleep under a treated net during the rainy season.</p>
      </div>
    </div>
  )
}

import { Link, useLocation } from 'react-router-dom'
import { AlertOctagon, Car, Droplets, ExternalLink, Phone, Pill, User } from 'lucide-react'
import { Button, Disclaimer } from '../ui'
import { EMERGENCY_HOSPITALS } from '../data'

const ROWS = [
  { icon: User, text: 'Stay with the person and keep them calm.' },
  { icon: Car, text: 'Do not drive yourself.' },
  { icon: Pill, text: 'Bring a list of your medicines.' },
  { icon: Droplets, text: 'No food or water if surgery is possible.' },
]

export function EmergencyScreen() {
  const location = useLocation()
  const fromResult = Boolean((location.state as { fromResult?: boolean } | null)?.fromResult)

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-card p-6 md:p-8 bg-danger text-white">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-full bg-white/15 grid place-items-center flex-none">
            <AlertOctagon size={22} strokeWidth={1.75} />
          </span>
          <p className="label font-semibold">Emergency</p>
        </div>
        <h1 className="h1 mt-4">Go to emergency care now.</h1>
        <p className="body-lg text-white mt-2">
          {fromResult ? 'Your answers point to a medical emergency.' : 'Call 112 or go to the nearest emergency unit.'}
        </p>
        <a href="tel:112" className="btn-emergency mt-6">
          <Phone size={22} strokeWidth={1.75} />
          Call 112
        </a>
      </div>

      <div className="card p-6">
        <h3 className="h3">While you wait</h3>
        <div className="flex flex-col gap-3 mt-4">
          {ROWS.map((r) => (
            <div key={r.text} className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none">
                <r.icon size={18} strokeWidth={1.75} />
              </span>
              <span className="body">{r.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="h3 mb-3">Nearby hospitals</h3>
        <div className="flex flex-col gap-3">
          {EMERGENCY_HOSPITALS.map((h) => (
            <div key={h.id} className="card p-5 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <p className="h3">{h.name}</p>
                <p className="caption text-ink-500 mt-0.5">
                  {h.area} · {h.distanceMin} min away · 24 hours
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.maps)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-compact btn-secondary"
              >
                <ExternalLink size={16} strokeWidth={1.75} />
                Open in Maps
              </a>
            </div>
          ))}
        </div>
      </div>

      <Link to="/app" className="btn btn-ghost self-start">
        Back to home
      </Link>

      <Disclaimer />
    </div>
  )
}

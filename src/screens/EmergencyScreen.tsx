import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertOctagon, ArrowLeft, Car, DoorOpen, ExternalLink, Phone, Users } from 'lucide-react'
import { useApp } from '../store'
import { EMERGENCY_HOSPITALS } from '../data'

const WAIT_ROWS = [
  { icon: Users, text: 'Stay with someone.' },
  { icon: DoorOpen, text: 'Unlock your door.' },
  { icon: Car, text: 'Do not drive yourself.' },
]

/* S9. Standalone full viewport screen, no shell chrome, no banner, no delay */
export function EmergencyScreen() {
  const { session } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  void location

  function goBack() {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/app')
  }

  return (
    <div className="min-h-dvh bg-danger text-white flex flex-col">
      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back"
          className="w-11 h-11 rounded-full grid place-items-center text-white border border-white/40 hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={20} strokeWidth={1.75} />
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-10 pb-8">
        <span className="w-16 h-16 rounded-full bg-white grid place-items-center text-danger flex-none" aria-hidden>
          <AlertOctagon size={30} strokeWidth={1.75} />
        </span>
        <h1 className="h1 text-white mt-5">Get emergency help now</h1>
        <p className="body-lg text-white mt-2">Go to the nearest emergency service.</p>
        <a
          href="tel:112"
          className="mt-7 h-[72px] px-10 rounded-full bg-white text-danger-ink label grid place-items-center gap-2"
          style={{ display: 'inline-flex', fontSize: 17, fontWeight: 600 }}
        >
          <Phone size={22} strokeWidth={1.75} className="text-danger" />
          Call 112
        </a>
      </div>

      <div className="bg-surface rounded-t-[32px] text-ink-900 px-4 md:px-8 pt-6 pb-10">
        <div className="mx-auto max-w-[640px] flex flex-col gap-5">
          <section>
            <h2 className="h2">Nearest hospitals</h2>
            <div className="flex flex-col gap-3 mt-4">
              {EMERGENCY_HOSPITALS.map((h) => (
                <div key={h.id} className="card p-4 md:p-5 flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <p className="h3">{h.name}</p>
                    <p className="caption text-ink-500 tnum mt-0.5">
                      {h.area} · {h.km} km
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.maps)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-compact btn-secondary"
                  >
                    <ExternalLink size={16} strokeWidth={1.75} />
                    Directions
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="h2">While you wait</h2>
            <div className="flex flex-col gap-3 mt-4">
              {WAIT_ROWS.map((r) => (
                <div key={r.text} className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
                    <r.icon size={18} strokeWidth={1.75} />
                  </span>
                  <span className="body">{r.text}</span>
                </div>
              ))}
            </div>
          </section>

          <Link to={session ? '/app' : '/'} className="btn btn-ghost self-start mt-2">
            I’m safe, go home
          </Link>
        </div>
      </div>
    </div>
  )
}

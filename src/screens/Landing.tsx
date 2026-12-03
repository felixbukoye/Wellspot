import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, MapPin, Stethoscope } from 'lucide-react'
import { Logo, Modal, Object3D } from '../ui'
import { useApp } from '../store'

const TILES = [
  { icon: Stethoscope, title: 'Check symptoms', text: 'Answer a few questions and get a care level.' },
  { icon: MapPin, title: 'Find care', text: 'Clinics near you with prices and open slots.' },
  { icon: CalendarDays, title: 'My visits', text: 'Book, reschedule or cancel in two taps.' },
]

const STEPS = [
  { title: 'Tell Sola what you feel', text: 'Answer five quick questions.' },
  { title: 'Get a care level', text: 'Emergency, urgent, soon or self care.' },
  { title: 'Book nearby', text: 'Compare clinics by price and distance.' },
]

export function Landing() {
  const { session } = useApp()
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-surface">
      <header className="grad">
        <div className="mx-auto max-w-[1120px] px-4 md:px-8">
          <div className="h-[72px] flex items-center justify-between">
            <Logo light />
            {session ? (
              <Link to="/app" className="btn btn-compact btn-on-gradient">
                Open app
              </Link>
            ) : (
              <Link to="/signup" className="btn btn-compact btn-on-gradient">
                Create account
              </Link>
            )}
          </div>
        </div>
        <div className="mx-auto max-w-[1120px] px-4 md:px-8 pt-4 md:pt-8 pb-20 md:pb-24">
          <div className="grid md:grid-cols-[1fr_auto] gap-6 md:gap-12 items-center">
            <div>
              <h1 className="h-display text-white max-w-[16ch]">Care that starts with what you feel.</h1>
              <p className="body-lg text-white mt-4 max-w-[44ch]">Check symptoms with Sola, then book a clinic near you in minutes.</p>
              <div className="flex flex-wrap gap-3 mt-8">
                <Link to="/signup" className="btn btn-on-gradient">
                  Check symptoms
                </Link>
                <Link to="/signup" className="btn btn-glass">
                  Find care near you
                </Link>
              </div>
            </div>
            <Object3D name="cross" size={200} className="hidden md:block" />
          </div>
          <div className="flex md:grid md:grid-cols-3 gap-3 md:gap-4 mt-10 md:mt-14 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
            {TILES.map((t) => (
              <div key={t.title} className="glass rounded-tile p-5 min-w-[240px] md:min-w-0">
                <span className="w-10 h-10 rounded-full bg-white/15 grid place-items-center text-white">
                  <t.icon size={20} strokeWidth={1.75} />
                </span>
                <p className="label text-white mt-4">{t.title}</p>
                <p className="caption text-white mt-1">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="bg-surface rounded-t-[32px] -mt-8 relative z-10">
        <section className="mx-auto max-w-[1120px] px-4 md:px-8 pt-12 md:pt-16 pb-4">
          <h2 className="h2">Three steps to the right care</h2>
          <div className="grid md:grid-cols-3 gap-3 md:gap-4 mt-6">
            {STEPS.map((s, i) => (
              <div key={s.title} className="card p-5 md:p-6">
                <span className="w-10 h-10 rounded-full bg-indigo-600 text-white label grid place-items-center tnum">{i + 1}</span>
                <p className="h3 mt-4">{s.title}</p>
                <p className="body text-ink-600 mt-1">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1120px] px-4 md:px-8 py-10 md:py-14">
          <div className="grad rounded-card p-6 md:p-10 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10">
            <div className="flex-1">
              <h2 className="h2 text-white">Feel something today?</h2>
              <p className="body text-white mt-2">Sola sorts your symptoms in about two minutes.</p>
              <Link to="/signup" className="btn btn-on-gradient mt-6">
                Check symptoms
              </Link>
            </div>
            <Object3D name="stethoscope" size={150} className="self-center" />
          </div>
        </section>

        <footer className="border-t border-line">
          <div className="mx-auto max-w-[1120px] px-4 md:px-8 py-8 flex flex-col md:flex-row md:items-center gap-4">
            <Logo />
            <p className="caption text-ink-500 md:mx-6">Sola guides you to care. It does not diagnose.</p>
            <div className="flex items-center gap-2 md:ml-auto">
              <button type="button" className="btn btn-compact btn-ghost" onClick={() => setPrivacyOpen(true)}>
                Privacy
              </button>
              <button type="button" className="btn btn-compact btn-ghost" onClick={() => setTermsOpen(true)}>
                Terms
              </button>
              <span className="caption text-ink-500 ml-2">© 2026 Wellspot</span>
            </div>
          </div>
        </footer>
      </main>

      <Modal open={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Privacy">
        <p className="body text-ink-600">
          Wellspot stores your symptom answers, visits and reminders in this browser. Nothing is sent to a server.
          Deleting your browser data removes everything Wellspot knows about you.
        </p>
        <button type="button" className="btn btn-primary w-full mt-6" onClick={() => setPrivacyOpen(false)}>
          Close
        </button>
      </Modal>
      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} title="Terms">
        <p className="body text-ink-600">
          Wellspot guides you to care. It does not diagnose. In an emergency, call 112 or go to the nearest emergency unit.
        </p>
        <button type="button" className="btn btn-primary w-full mt-6" onClick={() => setTermsOpen(false)}>
          Close
        </button>
      </Modal>
    </div>
  )
}

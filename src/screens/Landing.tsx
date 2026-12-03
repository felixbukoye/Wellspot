import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { Logo, Modal, Object3D, UrgencyBadge } from '../ui'
import { ClinicCard, LoginModal, useAuthGo } from '../components'
import { CLINICS } from '../data'
import { useApp } from '../store'

const HOW = [
  { object: 'heart', title: 'Describe', text: 'Type what you feel and how long.' },
  { object: 'stethoscope', title: 'Answer', text: 'Sola asks short follow up questions.' },
  { object: 'calendar', title: 'Get a plan', text: 'See your care level and book.' },
]

const FEATURED_IDS = ['lekki-family', 'ikoyi-medical', 'yaba-care']

export function Landing() {
  const { session, enterClinicView } = useApp()
  const go = useAuthGo()
  const navigate = useNavigate()
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)
  const [howOpen, setHowOpen] = useState(false)
  const [clinicsOpen, setClinicsOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const featured = FEATURED_IDS.map((id) => CLINICS.find((c) => c.id === id)!).filter(Boolean)

  return (
    <div className="min-h-dvh bg-surface">
      <header className="grad">
        <div className="mx-auto max-w-[1120px] px-4 md:px-8">
          <div className="h-[72px] flex items-center justify-between">
            <Logo light />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setClinicsOpen(true)}
                className="hidden md:inline-flex h-10 px-4 rounded-full label items-center text-white/90 hover:bg-white/10 transition-colors"
              >
                For clinics
              </button>
              {session ? (
                <Link to="/app" className="btn btn-compact btn-on-gradient">
                  Open app
                </Link>
              ) : (
                <>
                  <button type="button" onClick={() => setLoginOpen(true)} className="btn btn-compact btn-glass">
                    Log in
                  </button>
                  <Link to="/signup" className="btn btn-compact btn-on-gradient">
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1120px] px-4 md:px-8 pt-6 md:pt-10 pb-20 md:pb-24">
          <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-center">
            <div>
              <h1 className="h-display text-white">
                <span className="block">Not sure what&rsquo;s wrong?</span>
                <span className="block">Find out what to do next.</span>
              </h1>
              <p className="body-lg text-white mt-4 max-w-[44ch]">Answer a few questions. Get clear next steps and book a clinic in minutes.</p>
              <div className="flex flex-col md:flex-row gap-3 mt-8">
                <button type="button" onClick={() => go('/app/check')} className="btn btn-on-gradient w-full md:w-auto">
                  Check my symptoms
                </button>
                <button type="button" onClick={() => go('/app/care')} className="btn btn-glass w-full md:w-auto">
                  Find a clinic
                </button>
              </div>
            </div>
            <div className="flex flex-col items-center md:items-end">
              <div className="relative">
                <Object3D name="cross" size={340} className="hidden sm:block" />
                <Object3D name="cross" size={210} className="sm:hidden" />
                <div className="glass rounded-card p-4 flex flex-col gap-2 items-start mt-4 md:mt-0 md:absolute md:-bottom-3 md:-left-14">
                  <UrgencyBadge level="urgent" />
                  <span className="label text-white">See a doctor today</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="bg-surface rounded-t-[32px] -mt-8 relative z-10">
        <section className="mx-auto max-w-[1120px] px-4 md:px-8 pt-10 md:pt-14">
          <h2 className="h2">How it works</h2>
          <div className="grid md:grid-cols-3 gap-3 md:gap-4 mt-6">
            {HOW.map((h) => (
              <div key={h.title} className="card p-6">
                <Object3D name={h.object} size={96} />
                <h3 className="h3 mt-4">{h.title}</h3>
                <p className="body text-ink-600 mt-1">{h.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1120px] px-4 md:px-8 pt-8 md:pt-10">
          <div className="card p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
              <ShieldCheck size={20} strokeWidth={1.75} />
            </span>
            <p className="body text-ink-600">Sola guides you to care. It does not diagnose.</p>
          </div>
        </section>

        <section className="mx-auto max-w-[1120px] px-4 md:px-8 pt-10 md:pt-12 pb-12 md:pb-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="h2">Featured clinics</h2>
            <button type="button" className="btn btn-compact btn-ghost" onClick={() => go('/app/care')}>
              See all
            </button>
          </div>
          <div className="hidden md:grid md:grid-cols-3 gap-4">
            {featured.map((c) => (
              <ClinicCard key={c.id} clinic={c} />
            ))}
          </div>
          <div className="flex md:hidden gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 snap-x">
            {featured.map((c) => (
              <div key={c.id} className="min-w-[300px] snap-start">
                <ClinicCard clinic={c} />
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-line">
          <div className="mx-auto max-w-[1120px] px-4 md:px-8 py-8 flex flex-col md:flex-row md:items-center gap-4">
            <Logo />
            <div className="flex flex-wrap items-center gap-1 md:mx-4">
              <button type="button" className="btn btn-compact btn-ghost" onClick={() => setClinicsOpen(true)}>
                For clinics
              </button>
              <button type="button" className="btn btn-compact btn-ghost" onClick={() => setPrivacyOpen(true)}>
                Privacy
              </button>
              <button type="button" className="btn btn-compact btn-ghost" onClick={() => setTermsOpen(true)}>
                Terms
              </button>
              <button type="button" className="btn btn-compact btn-ghost" onClick={() => setHowOpen(true)}>
                How Sola works
              </button>
            </div>
            <span className="caption text-ink-500 md:ml-auto">© 2026 Wellspot</span>
          </div>
        </footer>
      </main>

      <Modal open={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Privacy">
        <p className="body text-ink-600">
          Wellspot stores your details and symptom answers in this browser. Nothing is sent to a server. Health details are shared with a clinic only when you
          choose.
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

      <Modal open={howOpen} onClose={() => setHowOpen(false)} title="How Sola works">
        <div className="flex flex-col gap-3">
          <p className="body text-ink-600">Sola asks a few questions about what you feel.</p>
          <p className="body text-ink-600">Your answers sort into a care level: Emergency, Urgent, Soon or Self care.</p>
          <p className="body text-ink-600">Sola does not diagnose and does not name medicines.</p>
        </div>
        <button type="button" className="btn btn-primary w-full mt-6" onClick={() => setHowOpen(false)}>
          Close
        </button>
      </Modal>

      <Modal open={clinicsOpen} onClose={() => setClinicsOpen(false)} title="Wellspot for clinics">
        <p className="body text-ink-600">A dashboard for your schedule, booking requests and patient visits.</p>
        <button
          type="button"
          className="btn btn-primary w-full mt-6"
          onClick={() => {
            enterClinicView()
            setClinicsOpen(false)
            navigate('/clinic')
          }}
        >
          Open clinic view
        </button>
      </Modal>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} next="/app" />
    </div>
  )
}

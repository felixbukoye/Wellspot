import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Phone, X } from 'lucide-react'
import { useApp } from '../store'
import { Disclaimer, UrgencyBadge } from '../ui'
import { cn } from '../lib'

const DOES = [
  'Sola asks a few short questions about how you feel.',
  'Your answers sort into one of four care levels.',
  'The level comes with next steps and clinics to book.',
]

const DOES_NOT = [
  'Sola does not diagnose.',
  'It does not name medicines or doses.',
  'It does not replace a visit to the doctor.',
]

const LEVEL_ROWS = [
  { level: 'emergency' as const, text: 'Go to emergency care now.' },
  { level: 'urgent' as const, text: 'Get checked today at a clinic near you.' },
  { level: 'soon' as const, text: 'Book a visit within a few days.' },
  { level: 'self' as const, text: 'Care for it at home and re-check if it changes.' },
]

const CATEGORIES = ['Wrong result', 'Confusing', 'Something else']

export function HowSolaWorks() {
  const navigate = useNavigate()
  const { pushToast } = useApp()
  const [category, setCategory] = useState<string | null>(null)
  const [text, setText] = useState('')

  function goBack() {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/app')
  }

  return (
    <div className="max-w-[720px] mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={goBack} aria-label="Back" className="icon-btn -ml-2">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </button>
      </div>

      <h1 className="h1 mt-2">How Sola works</h1>

      <div className="grid sm:grid-cols-2 gap-3">
        <section className="card p-5">
          <h2 className="h3">What Sola does</h2>
          <ul className="flex flex-col gap-3 mt-3">
            {DOES.map((line) => (
              <li key={line} className="body text-ink-600 flex items-start gap-2">
                <Check size={16} strokeWidth={2} style={{ color: '#12A150' }} className="flex-none mt-1" aria-hidden />
                {line}
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="h3">What Sola does not do</h2>
          <ul className="flex flex-col gap-3 mt-3">
            {DOES_NOT.map((line) => (
              <li key={line} className="body text-ink-600 flex items-start gap-2">
                <X size={16} strokeWidth={2} style={{ color: '#B42318' }} className="flex-none mt-1" aria-hidden />
                {line}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="h3">The four care levels</h2>
        <div className="flex flex-col gap-3 mt-3">
          {LEVEL_ROWS.map((r) => (
            <div key={r.level} className="flex items-center gap-3 flex-wrap">
              <UrgencyBadge level={r.level} />
              <span className="body text-ink-600">{r.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5" style={{ background: '#FEF3F2' }}>
        <h2 className="h3 text-danger-ink">In an emergency</h2>
        <p className="body text-ink-600 mt-2">Call 112 now if someone may be in danger.</p>
        <a href="tel:112" className="btn btn-emergency mt-4">
          <Phone size={18} strokeWidth={1.75} aria-hidden />
          Call 112
        </a>
      </section>

      <section className="card p-5">
        <h2 className="h3">Tell us how Sola did</h2>
        <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Feedback category">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} className={cn('chip', category === c && 'chip-selected')} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <label className="label block mb-2 mt-4" htmlFor="hsw-feedback">
          Feedback
        </label>
        <textarea
          id="hsw-feedback"
          className="input"
          style={{ height: 110 }}
          placeholder="One or two lines is plenty"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-primary mt-4"
          onClick={() => {
            setText('')
            setCategory(null)
            pushToast('Feedback sent')
          }}
        >
          Send
        </button>
      </section>

      <Disclaimer />
    </div>
  )
}

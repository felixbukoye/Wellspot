import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Disclaimer, UrgencyBadge } from '../ui'

const LEVEL_ROWS = [
  { level: 'emergency' as const, text: 'Go to emergency care now.' },
  { level: 'urgent' as const, text: 'Get checked the same day.' },
  { level: 'soon' as const, text: 'Book a visit within days.' },
  { level: 'self' as const, text: 'Care for it at home and watch it.' },
]

export function HowSolaWorks() {
  const navigate = useNavigate()
  return (
    <div className="max-w-[640px] mx-auto">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="icon-btn -ml-2">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </button>
      </div>

      <h1 className="h1 mt-2">How Sola works</h1>

      <section className="mt-6">
        <h2 className="h3">What Sola does</h2>
        <div className="flex flex-col gap-2 mt-3">
          <p className="body text-ink-600">Sola asks a few questions about what you feel.</p>
          <p className="body text-ink-600">Your answers sort into one of four care levels.</p>
          <p className="body text-ink-600">The level comes with clear next steps and clinics to book.</p>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="h3">The four care levels</h2>
        <div className="flex flex-col gap-3 mt-3">
          {LEVEL_ROWS.map((r) => (
            <div key={r.level} className="flex items-center gap-3">
              <UrgencyBadge level={r.level} />
              <span className="body text-ink-600">{r.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="h3">What Sola never does</h2>
        <div className="flex flex-col gap-2 mt-3">
          <p className="body text-ink-600">It does not diagnose.</p>
          <p className="body text-ink-600">It does not name medicines or doses.</p>
        </div>
      </section>

      <Disclaimer className="mt-6" />
    </div>
  )
}

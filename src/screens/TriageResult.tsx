import { Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../store'
import { CareRow, Disclaimer, LevelIconCircle, LEVELS } from '../ui'
import { clinicById } from '../data'
import { ClinicCard } from '../components'

export function TriageResult() {
  const { triage, setRecommendIds } = useApp()
  const navigate = useNavigate()
  if (!triage) return <Navigate to="/app/check" replace />
  if (triage.level === 'emergency') return <Navigate to="/app/emergency" replace />
  const l = LEVELS[triage.level]
  const recommended = triage.recommended.map(clinicById).filter(Boolean)

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-card p-6 md:p-8" style={{ background: l.tint }}>
        <div className="flex items-center gap-3">
          <LevelIconCircle level={triage.level} />
          <span className="label font-semibold" style={{ color: l.ink }}>
            {l.label}
          </span>
        </div>
        <h1 className="h1 mt-4">{triage.headline}</h1>
        <p className="body text-ink-600 mt-1">{triage.reason}</p>
        <div className="h-px bg-line my-5" />
        <p className="label text-ink-600">Your answers</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {triage.answers.map((a, i) => (
            <span key={`${a}-${i}`} className="chip chip-sm bg-surface text-ink-600">
              {a}
            </span>
          ))}
        </div>
        <div className="h-px bg-line my-5" />
        <p className="label text-ink-600">What to do</p>
        <div className="flex flex-col gap-3 mt-3">
          {triage.care.map((c) => (
            <CareRow key={c.label} icon={c.icon} label={c.label} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setRecommendIds(triage.recommended)
            navigate('/app/care')
          }}
        >
          Find care near you
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/app')}>
          Back to home
        </button>
      </div>

      <div>
        <h3 className="h3 mb-3">Sola suggests</h3>
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          {recommended.map((c) => (
            <ClinicCard key={c!.id} clinic={c!} recommended />
          ))}
        </div>
      </div>

      <Disclaimer />
    </div>
  )
}

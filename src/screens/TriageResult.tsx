import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Stethoscope, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useApp } from '../store'
import { explainFor } from '../sola'
import { Button, Disclaimer, EmergencyBanner, LEVELS, SidePanel } from '../ui'
import { TriageResultCard } from '../components'
import { fmtTime12 } from '../lib'
import type { Triage } from '../data'

export function TriageResult() {
  const { triage } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const readOnly = (location.state as { from?: string } | null)?.from === 'history'
  const [explainOpen, setExplainOpen] = useState(false)

  if (!triage) return <Navigate to="/app/check" replace />
  if (triage.level === 'emergency' && !readOnly) return <Navigate to="/app/emergency" replace />
  if (triage.level === 'self') return <SelfCareGuidance triage={triage} readOnly={readOnly} />
  if (triage.level === 'unsure') return <UnsureResult triage={triage} readOnly={readOnly} />

  const l = LEVELS[triage.level]
  const canBook = triage.level === 'urgent' || triage.level === 'soon'

  return (
    <div className="flex flex-col gap-5 max-w-[1120px]">
      <EmergencyBanner />
      <ResultBack readOnly={readOnly} />

      <div className="grid md:grid-cols-12 gap-5 md:gap-6 items-start">
        <div className="md:col-span-7 flex flex-col gap-4">
          <TriageResultCard
            level={triage.level}
            headline={triage.headline}
            reason={triage.reason}
            answers={triage.answers}
            care={triage.care}
            date={triage.date}
          />

          <p className="body flex items-center gap-2">
            <Stethoscope size={18} strokeWidth={1.75} className="text-indigo-600 flex-none" />
            Recommended care: {triage.recommendedCare}
          </p>

          <div className="flex flex-wrap gap-3">
            {readOnly ? (
              <>
                <Button variant="secondary" onClick={() => setExplainOpen(true)}>
                  Explain this result
                </Button>
                <Button variant="ghost" onClick={() => navigate('/app/history')}>
                  Back to history
                </Button>
              </>
            ) : (
              <>
                {canBook && (
                  <Button variant="primary" onClick={() => navigate('/app/care')}>
                    Book appointment
                  </Button>
                )}
                <Button variant={canBook ? 'secondary' : 'primary'} onClick={() => navigate('/app/care')}>
                  Find care
                </Button>
                <button type="button" className="btn btn-ghost" onClick={() => setExplainOpen(true)}>
                  Explain this result
                </button>
              </>
            )}
          </div>

          {!readOnly && (
            <button type="button" className="btn btn-compact btn-ghost self-start" onClick={() => navigate('/app/how-sola-works')}>
              How Sola works
            </button>
          )}

          <Disclaimer />
        </div>

        {!readOnly && (
          <div className="md:col-span-5">
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
                  <Stethoscope size={20} strokeWidth={1.75} />
                </span>
                <div>
                  <p className="label">Share with a clinic?</p>
                  <p className="caption text-ink-500 mt-0.5">You approve the summary before it is sent.</p>
                </div>
              </div>
              <p className="caption text-ink-600 mt-4">Booking at Lekki Family Clinic shares it with your visit.</p>
            </div>
          </div>
        )}
      </div>

      <ExplainPanel open={explainOpen} onClose={() => setExplainOpen(false)} triage={triage} />
    </div>
  )
}

function UnsureResult({ triage, readOnly }: { triage: Triage; readOnly?: boolean }) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col gap-5 max-w-[640px]">
      <EmergencyBanner />
      <ResultBack readOnly={readOnly} />
      <TriageResultCard level="unsure" headline={triage.headline} reason={triage.reason} answers={triage.answers} care={triage.care} date={triage.date} />
      <div className="flex flex-wrap gap-3">
        {readOnly ? (
          <Button variant="ghost" onClick={() => navigate('/app/history')}>
            Back to history
          </Button>
        ) : (
          <>
            <Button variant="primary" onClick={() => navigate('/app/care')}>
              Find care
            </Button>
            <Button variant="ghost" onClick={() => navigate('/app')}>
              Back to home
            </Button>
          </>
        )}
      </div>
      <Disclaimer />
    </div>
  )
}

/* S10 Self-care guidance */
function SelfCareGuidance({ triage, readOnly }: { triage: Triage; readOnly?: boolean }) {
  const navigate = useNavigate()
  const { addReminder, pushToast } = useApp()
  const [recheck, setRecheck] = useState<'24' | '48'>('24')

  function setReminder() {
    const d = new Date(Date.now() + (recheck === '24' ? 24 : 48) * 3600 * 1000)
    const h = d.getHours()
    const time = fmtTime12(h, 0)
    addReminder({ id: Math.random().toString(36).slice(2, 10), title: 'Re-check your symptoms', time, repeat: 'Once', on: true })
    pushToast('Reminder set')
  }

  return (
    <div className="flex flex-col gap-5 max-w-[640px]">
      <EmergencyBanner />
      <ResultBack readOnly={readOnly} />
      <TriageResultCard level="self" headline={triage.headline} reason={triage.reason} answers={triage.answers} care={triage.care} date={triage.date} />

      <div className="card p-5">
        <h2 className="h3">Home care</h2>
        <div className="flex flex-col gap-3 mt-3">
          {['Rest for the first day.', 'Drink warm fluids through the day.', 'Gargle warm salt water twice a day.', 'Keep a thermometer nearby.'].map((s) => (
            <p key={s} className="body text-ink-600">{s}</p>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="h3">Watch for</h2>
        <div className="flex flex-col gap-3 mt-3">
          {['A fever above 39 degrees.', 'Pain that gets worse after 3 days.', 'A new rash anywhere on the body.'].map((s) => (
            <p key={s} className="body text-ink-600">{s}</p>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="h3">See a doctor if</h2>
        <div className="flex flex-col gap-3 mt-3">
          <p className="body text-ink-600">Symptoms last past a week.</p>
          <p className="body text-ink-600">You get worse instead of better.</p>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="h3">Pharmacist tip</h2>
        <p className="body text-ink-600 mt-3">Ask a pharmacist about relief for a sore throat and runny nose.</p>
      </div>

      <div className="card p-5">
        <p className="label">Remind me to re-check</p>
        <div role="group" aria-label="Remind me to re-check" className="inline-flex bg-surface-soft rounded-full p-1 mt-3">
          {(
            [
              { id: '24', label: 'In 24 hours' },
              { id: '48', label: 'In 48 hours' },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setRecheck(o.id)}
              aria-pressed={recheck === o.id}
              className={`h-10 px-4 rounded-full caption font-medium transition-colors ${recheck === o.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <Button variant="secondary" className="mt-4" onClick={setReminder}>
          Set reminder
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        {readOnly ? (
          <Button variant="ghost" onClick={() => navigate('/app/history')}>
            Back to history
          </Button>
        ) : (
          <>
            <Button variant="primary" onClick={() => navigate('/app/care')}>
              Book anyway
            </Button>
            <Button variant="ghost" onClick={() => navigate('/app')}>
              Back to home
            </Button>
          </>
        )}
      </div>

      <Disclaimer />
    </div>
  )
}

/* S11 Explain this result */
function ExplainPanel({ open, onClose, triage }: { open: boolean; onClose: () => void; triage: Triage }) {
  const { pushToast } = useApp()
  const ex = explainFor(triage.level, triage.complaint)
  return (
    <SidePanel open={open} onClose={onClose} title="Why this result">
      <div className="flex flex-col gap-6 pt-1">
        <section>
          <h3 className="h3">Your answers</h3>
          <ul className="flex flex-col gap-2 mt-3">
            {triage.answers.length ? (
              triage.answers.map((a, i) => (
                <li key={`${a}-${i}`} className="body text-ink-600 flex items-start gap-2">
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2.5 flex-none" />
                  {a}
                </li>
              ))
            ) : (
              <li className="body text-ink-600">No answers recorded.</li>
            )}
          </ul>
        </section>

        <section>
          <h3 className="h3">What drove this</h3>
          <p className="body text-ink-600 mt-2">{ex.drove}</p>
        </section>

        <section>
          <h3 className="h3">What could change it</h3>
          <div className="flex flex-col gap-2 mt-2">
            {ex.change.map((c) => (
              <p key={c} className="body text-ink-600">{c}</p>
            ))}
          </div>
        </section>

        <section>
          <h3 className="h3">Limits</h3>
          <div className="flex flex-col gap-2 mt-2">
            {ex.limits.map((c) => (
              <p key={c} className="body text-ink-600">{c}</p>
            ))}
          </div>
        </section>

        <div className="border-t border-line pt-5">
          <p className="label">Was this helpful?</p>
          <div className="flex gap-2 mt-3">
            <button type="button" className="icon-btn bg-surface-soft" aria-label="Yes, this was helpful" onClick={() => { pushToast('Feedback sent'); onClose() }}>
              <ThumbsUp size={18} strokeWidth={1.75} />
            </button>
            <button type="button" className="icon-btn bg-surface-soft" aria-label="No, this was not helpful" onClick={() => { pushToast('Feedback sent'); onClose() }}>
              <ThumbsDown size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </SidePanel>
  )
}


function ResultBack({ readOnly }: { readOnly?: boolean }) {
  const navigate = useNavigate()
  return (
    <div>
      <button
        type="button"
        onClick={() => navigate(readOnly ? '/app/history' : '/app/check')}
        aria-label={readOnly ? 'Back to history' : 'Back to check'}
        className="icon-btn -ml-2"
      >
        <ArrowLeft size={20} strokeWidth={1.75} />
      </button>
    </div>
  )
}

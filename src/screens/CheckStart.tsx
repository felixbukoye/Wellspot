import { useNavigate } from 'react-router-dom'
import { useApp } from '../store'
import { CheckLayout } from './CheckLayout'
import { cn } from '../lib'

const WHO_OPTIONS = [
  { id: 'me', label: 'Me' },
  { id: 'someone', label: 'Someone else' },
] as const

const SEXES = ['Female', 'Male', 'Other']

export function CheckStart() {
  const navigate = useNavigate()
  const { intake, updateIntake, clearIntake } = useApp()

  function start() {
    navigate('/app/check/describe')
  }

  return (
    <CheckLayout back={() => navigate('/app')} topRight={
      <button type="button" onClick={() => navigate('/app/how-sola-works')} className="btn btn-compact btn-ghost">
        How Sola works
      </button>
    }>
      <h1 className="h1 mt-2">Who is this check for?</h1>

      <div role="group" aria-label="Who is this check for" className="inline-flex bg-surface-soft rounded-full p-1 mt-5">
        {WHO_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => updateIntake({ who: o.id })}
            aria-pressed={intake.who === o.id}
            className={cn('h-10 px-5 rounded-full caption font-medium transition-colors', intake.who === o.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600')}
          >
            {o.label}
          </button>
        ))}
      </div>

      {intake.who === 'someone' && (
        <div className="flex flex-col gap-4 mt-5 anim-fade">
          <div>
            <label className="label block mb-2" htmlFor="ck-age">
              Age
            </label>
            <input
              id="ck-age"
              className="input tnum"
              inputMode="numeric"
              value={intake.age}
              onChange={(e) => updateIntake({ age: e.target.value.replace(/[^0-9]/g, '').slice(0, 3) })}
              placeholder="6"
            />
          </div>
          <div>
            <p className="label mb-2">Sex</p>
            <div role="group" aria-label="Sex" className="inline-flex bg-surface-soft rounded-full p-1">
              {SEXES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateIntake({ sex: s })}
                  aria-pressed={intake.sex === s}
                  className={cn('h-10 px-4 rounded-full caption font-medium transition-colors', intake.sex === s ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600')}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="body text-ink-600 mt-6">
        {intake.who === 'someone' ? 'Answer as the person you are checking on.' : 'Answer a few questions about how you feel today.'}
      </p>

      <button type="button" className="btn btn-primary w-full mt-5" onClick={start}>
        Start
      </button>
      <button
        type="button"
        className="btn btn-ghost w-full mt-2"
        onClick={() => {
          clearIntake()
          navigate('/app')
        }}
      >
        Back
      </button>
    </CheckLayout>
  )
}

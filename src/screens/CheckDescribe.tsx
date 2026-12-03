import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Sparkles } from 'lucide-react'
import { useApp } from '../store'
import { BODY_ZONES, DURATIONS, EXAMPLES, isRedFlag, isVague } from '../sola'
import { Stepper } from '../ui'
import { CheckLayout } from './CheckLayout'
import { cn } from '../lib'

const ZONE_LABELS: Record<string, string> = Object.fromEntries(BODY_ZONES.map((z) => [z.id, z.label]))

export function CheckDescribe() {
  const navigate = useNavigate()
  const { intake, updateIntake } = useApp()
  const [pickerOpen, setPickerOpen] = useState(false)

  const hasText = intake.text.trim().length > 0
  const vague = hasText && isVague(intake)
  const flagged = isRedFlag(intake.text)

  function toggleZone(id: string) {
    const zones = intake.zones.includes(id) ? intake.zones.filter((z) => z !== id) : [...intake.zones, id]
    updateIntake({ zones })
  }

  function zoneButton(id: string, small?: boolean) {
    const sel = intake.zones.includes(id)
    return (
      <button key={id} type="button" onClick={() => toggleZone(id)} aria-pressed={sel} className={cn('chip', small && 'chip-sm', sel && 'chip-selected')}>
        {sel && <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-current flex-none" />}
        {ZONE_LABELS[id]}
      </button>
    )
  }

  return (
    <CheckLayout
      back={() => navigate('/app/check')}
      topRight={
        <button type="button" onClick={() => navigate('/app/how-sola-works')} className="btn btn-compact btn-ghost">
          How Sola works
        </button>
      }
    >
      <div className="mt-2">
        <Stepper step={1} total={5} caption="Question 1 of 5" />
      </div>

      <h1 className="h1 mt-4">What are you feeling?</h1>

      <textarea
        className="input mt-4"
        style={{ height: 160 }}
        placeholder="Describe it in your own words"
        aria-label="Describe what you feel"
        value={intake.text}
        onChange={(e) => updateIntake({ text: e.target.value })}
      />

      <div className="flex flex-wrap gap-2 mt-3">
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" className="chip chip-sm" onClick={() => updateIntake({ text: ex })}>
            {ex}
          </button>
        ))}
      </div>

      {vague && !flagged && (
        <div className="flex gap-2.5 items-start bg-surface-soft rounded-[20px] rounded-bl-md p-4 mt-4 anim-fade" role="status">
          <span className="w-8 h-8 rounded-full bg-indigo-600 grid place-items-center text-white flex-none" aria-hidden>
            <Sparkles size={16} strokeWidth={1.75} />
          </span>
          <p className="body text-ink-600">Add a little more, like where it hurts or how long it has lasted.</p>
        </div>
      )}

      <p className="label mt-6">Body areas</p>

      <div className="hidden md:block mt-3">
        <BodyMapCard selected={intake.zones} onToggle={toggleZone} />
      </div>

      <div className="md:hidden mt-3">
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          aria-expanded={pickerOpen}
          className="flex items-center justify-between w-full h-12 px-4 rounded-input bg-surface-soft label text-ink-900"
        >
          {pickerOpen ? 'Pick the areas that hurt' : intake.zones.length ? `Picked: ${intake.zones.map((z) => ZONE_LABELS[z]).join(', ')}` : 'Pick the areas that hurt'}
          <ChevronDown size={18} strokeWidth={1.75} className={cn('text-ink-500 transition-transform', pickerOpen && 'rotate-180')} />
        </button>
        {pickerOpen && <div className="flex flex-wrap gap-2 mt-3 anim-fade">{BODY_ZONES.map((z) => zoneButton(z.id))}</div>}
      </div>

      <p className="label mt-6">How long has this been going on?</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {DURATIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => updateIntake({ durationId: intake.durationId === d.id ? '' : d.id })}
            aria-pressed={intake.durationId === d.id}
            className={cn('chip', intake.durationId === d.id && 'chip-selected')}
          >
            {d.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-primary w-full mt-7"
        disabled={!hasText}
        onClick={() => {
          if (flagged) {
            navigate('/app/emergency')
            return
          }
          navigate('/app/check/follow-ups')
        }}
      >
        Continue
      </button>
    </CheckLayout>
  )
}

/* Front and back outlines with tappable zones, shown in the desktop side card */
function BodyMapCard({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="card p-5">
      <div className="grid grid-cols-2 gap-4 max-w-[320px] mx-auto">
        <BodyFigure side="front" selected={selected} onToggle={onToggle} />
        <BodyFigure side="back" selected={selected} onToggle={onToggle} />
      </div>
      <div className="flex flex-wrap gap-2 justify-center mt-2">
        {BODY_ZONES.map((z) => {
          const sel = selected.includes(z.id)
          return (
            <button key={z.id} type="button" onClick={() => onToggle(z.id)} aria-pressed={sel} className={cn('chip chip-sm', sel && 'chip-selected')}>
              {z.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function BodyFigure({ side, selected, onToggle }: { side: 'front' | 'back'; selected: string[]; onToggle: (id: string) => void }) {
  const fill = (id: string) => (selected.includes(id) ? '#8F82F5' : '#D4CEFF')
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 250" className="w-full max-w-[130px]" role="group" aria-label={`${side} body outline`}>
        {/* torso silhouette */}
        <path
          d="M45 46 Q60 40 75 46 L84 56 Q88 80 82 100 L80 130 Q72 140 60 140 Q48 140 40 130 L38 100 Q32 80 36 56 Z"
          fill="#F6F6FA"
          stroke="#E4E3EC"
          strokeWidth="2"
        />
        {/* head */}
        <g onClick={() => onToggle('head')} className="cursor-pointer">
          <circle cx="60" cy="22" r="15" fill={fill('head')} stroke="#FFFFFF" strokeWidth="2" />
          <title>Head</title>
        </g>
        {/* chest */}
        <g onClick={() => onToggle('chest')} className="cursor-pointer">
          <path d="M42 58 Q60 52 78 58 L80 88 Q60 94 40 88 Z" fill={fill('chest')} stroke="#FFFFFF" strokeWidth="2" />
          <title>Chest</title>
        </g>
        {/* abdomen */}
        <g onClick={() => onToggle('abdomen')} className="cursor-pointer">
          <path d="M40 92 Q60 98 80 92 L78 122 Q60 130 42 122 Z" fill={fill('abdomen')} stroke="#FFFFFF" strokeWidth="2" />
          <title>Abdomen</title>
        </g>
        {/* arms */}
        <g onClick={() => onToggle('arms')} className="cursor-pointer">
          <rect x="20" y="58" width="16" height="72" rx="8" fill={fill('arms')} stroke="#FFFFFF" strokeWidth="2" />
          <rect x="84" y="58" width="16" height="72" rx="8" fill={fill('arms')} stroke="#FFFFFF" strokeWidth="2" />
          <title>Arms</title>
        </g>
        {/* legs */}
        <g onClick={() => onToggle('legs')} className="cursor-pointer">
          <path d="M44 132 L58 132 L56 226 Q55 234 48 234 Q42 234 42 226 Z" fill={fill('legs')} stroke="#FFFFFF" strokeWidth="2" />
          <path d="M62 132 L76 132 L78 226 Q78 234 72 234 Q65 234 64 226 Z" fill={fill('legs')} stroke="#FFFFFF" strokeWidth="2" />
          <title>Legs</title>
        </g>
      </svg>
      <span className="caption text-ink-500 mt-1 capitalize">{side}</span>
    </div>
  )
}

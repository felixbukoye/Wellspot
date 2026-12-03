import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlarmClock, Building2, Clock, MapPin, Sparkles } from 'lucide-react'
import { clinicById, type Clinic } from './data'
import { addDays, cn, fmtDate, fmtDayNum, fmtMonth, fmtPrice, fmtTime12, fmtWeekday, isoDate, nextFreeSlot, SLOT_TIMES, slotPast, slotTaken } from './lib'
import { useApp } from './store'

export function ClinicCard({ clinic, recommended }: { clinic: Clinic; recommended?: boolean }) {
  const slot = useMemo(() => nextFreeSlot(clinic.id), [clinic.id])
  return (
    <div className="card p-5 md:p-6 relative">
      {recommended && (
        <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium">
          <Sparkles size={14} strokeWidth={1.75} />
          Recommended by Sola
        </span>
      )}
      <Link to={`/app/care/${clinic.id}`} className="flex gap-4">
        <span className="w-[72px] h-[72px] rounded-input bg-indigo-50 grid place-items-center text-indigo-700 h3 flex-none" aria-hidden>
          {clinic.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')}
        </span>
        <div className="min-w-0">
          <h3 className={cn('h3', recommended && 'pr-28')}>{clinic.name}</h3>
          <p className="caption text-ink-500 mt-1 flex items-center gap-1">
            <MapPin size={14} strokeWidth={1.75} className="flex-none" />
            {clinic.area} · {clinic.distanceMin} min away
          </p>
          <div className="flex gap-2 mt-2">
            {clinic.specialties.slice(0, 2).map((s) => (
              <span key={s} className="chip chip-sm bg-surface text-ink-600 font-medium">
                {labelFor(s)}
              </span>
            ))}
          </div>
        </div>
      </Link>
      <div className="flex items-center justify-between mt-4 gap-3">
        <p className="caption text-ink-600 flex items-center gap-1.5 tnum">
          <Clock size={14} strokeWidth={1.75} className="flex-none" />
          Next: {fmtDate(slot.date)}, {slot.time}
        </p>
        <div className="flex items-center gap-3">
          <span className="label tnum">{fmtPrice(clinic.price)}</span>
          <Link to={`/app/care/${clinic.id}/book`} className="btn btn-compact btn-primary">
            Book now
          </Link>
        </div>
      </div>
    </div>
  )
}

function labelFor(s: Clinic['specialties'][number]) {
  const map: Record<string, string> = {
    general: 'General care',
    paediatrics: 'Paediatrics',
    womens: "Women's health",
    emergency: 'Emergency care',
    dental: 'Dental care',
    eye: 'Eye care',
    maternity: 'Maternity',
    imaging: 'Imaging',
    lab: 'Lab tests',
  }
  return map[s] ?? s
}

export function DateStrip({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i))
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="group" aria-label="Pick a day">
      {days.map((d) => {
        const iso = isoDate(d)
        const sel = iso === value
        return (
          <button
            key={iso}
            type="button"
            onClick={() => onChange(iso)}
            aria-pressed={sel}
            className={cn(
              'w-16 h-[72px] rounded-tile flex flex-col items-center justify-center gap-0.5 flex-none transition-colors',
              sel ? 'bg-indigo-600 text-white' : 'bg-surface-soft text-ink-600 hover:bg-indigo-50',
            )}
          >
            <span className={cn('caption', sel && 'text-white')}>{fmtWeekday(iso)}</span>
            <span className={cn('h3 tnum leading-6', sel ? 'text-white' : 'text-ink-900')}>{fmtDayNum(iso)}</span>
            <span className={cn('caption tnum', sel ? 'text-white' : 'text-ink-500')}>{fmtMonth(iso)}</span>
          </button>
        )
      })}
    </div>
  )
}

export function SlotGrid({
  clinicId,
  date,
  value,
  onChange,
}: {
  clinicId: string
  date: string
  value: string
  onChange: (t: string) => void
}) {
  return (
    <div className="grid grid-cols-3 md:grid-cols-5 gap-2" role="group" aria-label="Pick a time">
      {SLOT_TIMES.map((t) => {
        const taken = slotTaken(clinicId, date, t) || slotPast(date, t)
        const sel = value === t
        return (
          <button
            key={t}
            type="button"
            disabled={taken}
            onClick={() => onChange(t)}
            aria-label={taken ? `${t}, taken` : t}
            title={taken ? 'Taken' : undefined}
            className={cn(
              'h-11 rounded-full caption tnum flex items-center justify-center transition-colors',
              sel ? 'bg-indigo-600 text-white label' : '',
              !sel && taken && 'bg-surface-soft text-ink-500 line-through cursor-not-allowed',
              !sel && !taken && 'bg-surface-soft text-ink-600 hover:bg-indigo-50',
            )}
          >
            {t}
          </button>
        )
      })}
    </div>
  )
}

export function ReminderModal({
  open,
  onClose,
  initialTitle = '',
  onSet,
}: {
  open: boolean
  onClose: () => void
  initialTitle?: string
  onSet?: () => void
}) {
  const { addReminder, pushToast } = useApp()
  const [title, setTitle] = useState(initialTitle)
  const [time, setTime] = useState('20:00')
  const [repeat, setRepeat] = useState<'Daily' | 'Weekly' | 'Once'>('Daily')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setTitle(initialTitle)
      setTime('20:00')
      setRepeat('Daily')
      setError('')
    }
  }, [open, initialTitle])

  if (!open) return null

  function save() {
    if (!title.trim()) {
      setError('Give the reminder a name.')
      return
    }
    const [h, m] = time.split(':').map(Number)
    addReminder({ id: Math.random().toString(36).slice(2, 10), title: title.trim(), time: fmtTime12(h || 0, m || 0), repeat, on: true })
    onSet?.()
    pushToast('Reminder set')
    onClose()
  }

  return (
    <div>
      <div>
        <label className="label block mb-2" htmlFor="rem-title">
          Name
        </label>
        <input
          id="rem-title"
          className={cn('input', error && 'input-error')}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setError('')
          }}
          placeholder="Take malaria medication"
        />
        {error && (
          <p className="caption text-danger-ink flex items-center gap-1.5 mt-2">
            <AlarmClock size={14} strokeWidth={1.75} />
            {error}
          </p>
        )}
      </div>
      <div className="mt-4">
        <label className="label block mb-2" htmlFor="rem-time">
          Time
        </label>
        <input id="rem-time" className="input tnum" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      <div className="mt-4">
        <p className="label mb-2">Repeat</p>
        <div className="flex gap-2">
          {(['Daily', 'Weekly', 'Once'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRepeat(r)}
              aria-pressed={repeat === r}
              className={cn('chip', repeat === r && 'chip-selected')}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn btn-primary w-full mt-6" onClick={save}>
        Set reminder
      </button>
    </div>
  )
}

export function ClinicLogo({ id, size = 56 }: { id: string; size?: number }) {
  const clinic = clinicById(id)
  return (
    <span
      aria-hidden
      className="rounded-input bg-indigo-50 grid place-items-center text-indigo-700 h3 flex-none"
      style={{ width: size, height: size, fontSize: size * 0.28 }}
    >
      {clinic
        ? clinic.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
        : ''}
    </span>
  )
}

export function MiniBuilding() {
  return <Building2 size={20} strokeWidth={1.75} />
}

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlarmClock, Clock, Eye, EyeOff, MapPin, Sparkles } from 'lucide-react'
import { clinicById, type Clinic, type TriageLevel } from './data'
import { addDays, cn, fmtDate, fmtDayNum, fmtMonth, fmtPrice, fmtTime12, fmtWeekday, isoDate, nextFreeSlot, SLOT_TIMES, slotPast, slotTaken } from './lib'
import { useApp } from './store'
import { Button, CareRow, Input, LevelIconCircle, LEVELS, Modal } from './ui'

/* Navigate to a patient route, routing guests through sign up with the destination kept */
export function useAuthGo() {
  const { session } = useApp()
  const navigate = useNavigate()
  return useCallback(
    (path: string) => {
      if (session) navigate(path)
      else navigate(`/signup?next=${encodeURIComponent(path)}`)
    },
    [session, navigate],
  )
}

export function ClinicCard({ clinic, recommended }: { clinic: Clinic; recommended?: boolean }) {
  const slot = useMemo(() => nextFreeSlot(clinic.id), [clinic.id])
  const go = useAuthGo()
  return (
    <div className="card p-4 md:p-5 relative flex flex-col gap-3 w-full min-w-0 max-w-full overflow-hidden">
      <div
        role="link"
        tabIndex={0}
        onClick={() => go(`/app/care/${clinic.id}`)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            go(`/app/care/${clinic.id}`)
          }
        }}
        className="flex gap-4 cursor-pointer min-w-0"
      >
        <img
          src={clinic.photo ?? '/img/clinic-interior.jpg'}
          alt={`Inside ${clinic.name}`}
          className="w-24 h-24 rounded-tile object-cover flex-none bg-indigo-50"
          loading="lazy"
        />
        <div className="min-w-0 flex-1">
          {recommended && (
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium mb-1">
              <Sparkles size={14} strokeWidth={1.75} />
              Recommended by Sola
            </span>
          )}
          <h3 className="h3 truncate">{clinic.name}</h3>
          <p className="caption text-ink-500 mt-1 flex items-center gap-1">
            <MapPin size={14} strokeWidth={1.75} className="flex-none" />
            {clinic.area} · {clinic.distanceMin} min away
          </p>
          <p className="caption text-ink-600 mt-1.5 flex items-center gap-1.5 tnum">
            <Clock size={14} strokeWidth={1.75} className="flex-none" />
            Next: {fmtDate(slot.date)}, {slot.time}
          </p>
        </div>
      </div>
      <div className="bg-surface-soft rounded-tile px-4 py-3 flex items-center justify-between gap-3">
        <span className="label tnum">{fmtPrice(clinic.price)}</span>
        <button type="button" onClick={() => go(`/app/care/${clinic.id}/book`)} className="btn btn-primary">
          Book now
        </button>
      </div>
    </div>
  )
}

export function DoctorAvatar({ name, photo, size = 44 }: { name: string; photo?: string; size?: number }) {
  if (photo) {
    return <img src={photo} alt="" aria-hidden="true" className="rounded-full object-cover flex-none bg-indigo-50" style={{ width: size, height: size }} loading="lazy" />
  }
  return (
    <span
      aria-hidden
      className="rounded-full bg-indigo-100 grid place-items-center caption font-semibold text-indigo-900 flex-none"
      style={{ width: size, height: size }}
    >
      {name
        .replace('Dr ', '')
        .split(' ')
        .map((w) => w[0])
        .join('')}
    </span>
  )
}

export function DateStrip({ value, onChange, counts }: { value: string; onChange: (iso: string) => void; counts?: number[] }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i))
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="group" aria-label="Pick a day">
      {days.map((d, i) => {
        const iso = isoDate(d)
        const sel = iso === value
        return (
          <button
            key={iso}
            type="button"
            onClick={() => onChange(iso)}
            aria-pressed={sel}
            className={cn(
              'w-16 h-[76px] rounded-tile flex flex-col items-center justify-center gap-1 flex-none transition-colors',
              sel ? 'bg-indigo-600 text-white' : 'bg-surface-soft text-ink-600 hover:bg-indigo-50',
            )}
          >
            {counts ? (
              <>
                <span className={cn('label tnum', sel ? 'text-white' : 'text-ink-900')}>
                  {fmtDayNum(iso)} {fmtMonth(iso)}
                </span>
                <span className={cn('caption tnum font-normal', sel ? 'text-white' : 'text-ink-500')}>{counts[i]} appts</span>
              </>
            ) : (
              <>
                <span className={cn('caption', sel && 'text-white')}>{fmtWeekday(iso)}</span>
                <span className={cn('h3 tnum leading-6', sel ? 'text-white' : 'text-ink-900')}>{fmtDayNum(iso)}</span>
                <span className={cn('caption tnum', sel ? 'text-white' : 'text-ink-500')}>{fmtMonth(iso)}</span>
              </>
            )}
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
  highlight,
}: {
  clinicId: string
  date: string
  value: string
  onChange: (t: string) => void
  highlight?: string[]
}) {
  const { appointments } = useApp()
  const booked = appointments
    .filter((a) => (a.status === 'booked' || a.status === 'checked_in') && a.clinicId === clinicId && a.date === date)
    .map((a) => a.time)
  return (
    <div className="grid grid-cols-3 md:grid-cols-5 gap-2" role="group" aria-label="Pick a time">
      {SLOT_TIMES.map((t) => {
        const taken = slotTaken(clinicId, date, t) || slotPast(date, t) || booked.includes(t)
        const sel = value === t
        const lit = !taken && highlight?.includes(t)
        return (
          <button
            key={t}
            type="button"
            disabled={taken}
            onClick={() => onChange(t)}
            aria-label={taken ? `${t}, taken` : t}
            className={cn(
              'min-h-11 rounded-full caption tnum flex flex-col items-center justify-center py-1.5 px-3 transition-colors',
              sel ? 'bg-indigo-600 text-white label' : '',
              lit && 'bg-indigo-100 text-indigo-900 ring-2 ring-indigo-600',
              !sel && !lit && taken && 'bg-surface-soft text-ink-500 cursor-not-allowed',
              !sel && !lit && !taken && 'bg-surface-soft text-ink-600 hover:bg-indigo-50',
            )}
          >
            <span className={cn(taken && 'line-through')}>{t}</span>
            {taken && (
              <span className="caption" style={{ fontSize: 10 }}>
                Taken
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function DataTable({
  headers,
  gridCols,
  rows,
  onRowClick,
}: {
  headers: string[]
  gridCols: string
  rows: { id: string; cells: ReactNode[]; tone?: 'pin' }[]
  onRowClick?: (id: string) => void
}) {
  return (
    <div>
      <div className="grid gap-3 py-2 caption text-ink-500 border-b border-line" style={{ gridTemplateColumns: gridCols }}>
        {headers.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      {rows.map((r) => (
        <div
          key={r.id}
          className={cn(
            'row-hover grid gap-3 py-3 border-b border-line last:border-b-0 items-center md:h-14',
            onRowClick && 'cursor-pointer',
            r.tone === 'pin' && 'bg-indigo-50 rounded-tile px-2 -mx-2',
          )}
          style={{ gridTemplateColumns: gridCols }}
          onClick={onRowClick ? () => onRowClick(r.id) : undefined}
          role={onRowClick ? 'button' : undefined}
          tabIndex={onRowClick ? 0 : undefined}
          onKeyDown={
            onRowClick
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') onRowClick(r.id)
                }
              : undefined
          }
        >
          {r.cells.map((c, i) => (
            <div key={i} className="min-w-0">
              {c}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function TriageResultCard({
  level,
  headline,
  reason,
  answers,
  care,
  date,
}: {
  level: TriageLevel
  headline: string
  reason: string
  answers: string[]
  care: { icon: string; label: string }[]
  date?: string
}) {
  if (level === 'unsure') {
    return (
      <div className="card p-6 md:p-8">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-full bg-indigo-100 grid place-items-center text-indigo-600 flex-none">
            <Sparkles size={20} strokeWidth={1.75} />
          </span>
          <span className="label font-semibold text-indigo-900">Not sure</span>
          {date && <span className="caption text-ink-500 ml-auto tnum">Checked {fmtDate(date)}</span>}
        </div>
        <h1 className="h1 mt-4">{headline}</h1>
        <p className="body text-ink-600 mt-1">{reason}</p>
        {answers.length > 0 && (
          <>
            <div className="h-px bg-line my-5" />
            <p className="label text-ink-600">Your answers</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {answers.map((a, i) => (
                <span key={`${a}-${i}`} className="chip chip-sm bg-surface text-ink-600">
                  {a}
                </span>
              ))}
            </div>
          </>
        )}
        <div className="h-px bg-line my-5" />
        <p className="label text-ink-600">What to do</p>
        <div className="flex flex-col gap-3 mt-3">
          {care.map((c) => (
            <CareRow key={c.label} icon={c.icon} label={c.label} />
          ))}
        </div>
      </div>
    )
  }
  const l = LEVELS[level]
  return (
    <div className="rounded-card p-6 md:p-8" style={{ background: l.tint }}>
      <div className="flex items-center gap-3">
        <LevelIconCircle level={level} />
        <span className="label font-semibold" style={{ color: l.ink }}>
          {l.label}
        </span>
        {date && <span className="caption text-ink-500 ml-auto tnum">Checked {fmtDate(date)}</span>}
      </div>
      <h1 className="h1 mt-4">{headline}</h1>
      <p className="body text-ink-600 mt-1">{reason}</p>
      <div className="h-px bg-line my-5" />
      <p className="label text-ink-600">Your answers</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {answers.map((a, i) => (
          <span key={`${a}-${i}`} className="chip chip-sm bg-surface text-ink-600">
            {a}
          </span>
        ))}
      </div>
      <div className="h-px bg-line my-5" />
      <p className="label text-ink-600">What to do</p>
      <div className="flex flex-col gap-3 mt-3">
        {care.map((c) => (
          <CareRow key={c.label} icon={c.icon} label={c.label} />
        ))}
      </div>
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
    <Modal open={open} onClose={onClose} title="Set a reminder">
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
          placeholder="Evening temperature check"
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
            <button key={r} type="button" onClick={() => setRepeat(r)} aria-pressed={repeat === r} className={cn('chip', repeat === r && 'chip-selected')}>
              {r}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn btn-primary w-full mt-6" onClick={save}>
        Set reminder
      </button>
    </Modal>
  )
}

export function LoginModal({ open, onClose, next = '/app' }: { open: boolean; onClose: () => void; next?: string }) {
  const { logInDemo } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('kemi.balogun@example.com')
  const [password, setPassword] = useState('wellspot')
  const [show, setShow] = useState(false)

  function submit() {
    logInDemo()
    onClose()
    navigate(next)
  }

  return (
    <Modal open={open} onClose={onClose} title="Log in">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <Input label="Email" id="li-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <div>
          <label className="label block mb-2" htmlFor="li-password">
            Password
          </label>
          <div className="relative">
            <input
              id="li-password"
              type={show ? 'text' : 'password'}
              className="input pr-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 icon-btn"
            >
              {show ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
            </button>
          </div>
        </div>
        <Button variant="primary" type="submit" full className="mt-1">
          Log in
        </Button>
      </form>
    </Modal>
  )
}

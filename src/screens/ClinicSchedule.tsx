import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Settings } from 'lucide-react'
import { useApp } from '../store'
import { CLINIC_TODAY, type ClinicRow } from '../data'
import { Button, Modal, SidePanel, Switch } from '../ui'
import { cn, hash, isoDate, slotToMin } from '../lib'

const HOUR_H = 56
const DAY_START = 8 * 60
const DAY_END = 18 * 60
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DOCTORS = ['All doctors', 'Dr Amaka Eze', 'Dr Tunde Bello', 'Dr Funmi Adeoye']
const POOL = [
  { patient: 'Bode Olatunji', reason: 'Follow-up' },
  { patient: 'Ngozi Eze', reason: 'Malaria test' },
  { patient: 'Fatima Bello', reason: 'Vaccination' },
  { patient: 'Tobi Adeyemi', reason: 'Skin rash' },
  { patient: 'Dayo Fakorede', reason: 'Blood pressure check' },
  { patient: 'Lara Adeleke', reason: 'Sore throat' },
]
const SLOTS = ['8:00 am', '8:30 am', '9:00 am', '9:30 am', '10:00 am', '10:30 am', '11:00 am', '11:30 am', '12:00 pm', '12:30 pm', '1:00 pm', '1:30 pm', '2:00 pm', '2:30 pm', '3:00 pm', '3:30 pm', '4:00 pm', '4:30 pm', '5:00 pm', '5:30 pm']

interface WeekEvent {
  id: string
  dow: number
  start: string
  end: string
  patient: string
  doctor: string
  row?: ClinicRow
}

interface Block {
  id: string
  dow: number
  start: string
  end: string
  reason: string
}

function mondayOf(offset: number) {
  const now = new Date()
  const shift = (now.getDay() + 6) % 7
  const d = new Date(now)
  d.setDate(now.getDate() - shift + offset * 7)
  return d
}

function dayLabel(d: Date) {
  return `${DAYS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONS[d.getMonth()]}`
}

function timeToMin(t: string) {
  return slotToMin(t)
}

export function ClinicSchedule() {
  const navigate = useNavigate()
  const { pushToast } = useApp()
  const [offset, setOffset] = useState(0)
  const [doctor, setDoctor] = useState(DOCTORS[0])
  const [blocks, setBlocks] = useState<Block[]>([
    { id: 'b1', dow: 2, start: '12:00 pm', end: '1:00 pm', reason: 'Lunch break' },
    { id: 'b2', dow: 4, start: '4:00 pm', end: '5:00 pm', reason: 'Admin time' },
  ])
  const [blockOpen, setBlockOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const weekStart = mondayOf(offset)
  const todayIso = isoDate(new Date())
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    return d
  }), [weekStart])

  const events: WeekEvent[] = useMemo(() => {
    const out: WeekEvent[] = []
    weekDays.forEach((d, dow) => {
      const iso = isoDate(d)
      if (iso === todayIso) {
        CLINIC_TODAY.forEach((r) => {
          const endMin = Math.min(slotToMin(r.time) + 45, DAY_END)
          out.push({ id: r.id, dow, start: r.time, end: minToTime(endMin), patient: r.patient, doctor: r.doctor ?? 'Dr Amaka Eze', row: r })
        })
        return
      }
      const count = 2 + (hash(iso) % 3)
      const usedTimes = new Set<number>()
      for (let i = 0; i < count; i++) {
        const seed = hash(iso + i * 7)
        const slot = SLOTS[(seed % 14) + 2]
        if (usedTimes.has(timeToMin(slot))) continue
        usedTimes.add(timeToMin(slot))
        const p = POOL[seed % POOL.length]
        out.push({
          id: `${iso}-${i}`,
          dow,
          start: slot,
          end: minToTime(Math.min(timeToMin(slot) + 45, DAY_END)),
          patient: p.patient,
          doctor: DOCTORS[1 + (seed % 3)],
        })
      }
    })
    return out
  }, [weekDays, todayIso])

  const visibleEvents = events.filter((e) => doctor === DOCTORS[0] || e.doctor === doctor)
  const visibleBlocks = blocks

  const label = `${dayLabel(weekDays[0])} to ${dayLabel(weekDays[6])}`

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2 flex-wrap">
        <h1 className="h1 mr-auto">Schedule</h1>
        <button type="button" className="icon-btn" aria-label="Previous week" onClick={() => setOffset((o) => o - 1)}>
          <ChevronLeft size={20} strokeWidth={1.75} />
        </button>
        <span className="caption text-ink-600 tnum min-w-[170px] text-center">{label}</span>
        <button type="button" className="icon-btn" aria-label="Next week" onClick={() => setOffset((o) => o + 1)}>
          <ChevronRight size={20} strokeWidth={1.75} />
        </button>
        <label className="sr-only" htmlFor="sch-doctor">
          Doctor
        </label>
        <select id="sch-doctor" className="input h-11 w-auto py-0" value={doctor} onChange={(e) => setDoctor(e.target.value)}>
          {DOCTORS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <Button variant="secondary" onClick={() => setBlockOpen(true)}>
          <Plus size={18} strokeWidth={1.75} />
          Block time
        </Button>
        <button type="button" className="icon-btn" aria-label="Schedule settings" onClick={() => setSettingsOpen(true)}>
          <Settings size={20} strokeWidth={1.75} />
        </button>
      </div>

      <div className="card p-6 overflow-x-auto">
        <div className="min-w-[880px]">
          <div className="grid gap-x-3" style={{ gridTemplateColumns: '64px repeat(7, 1fr)' }}>
            <span />
            {weekDays.map((d, i) => (
              <span key={i} className={cn('caption text-center pb-2', isoDate(d) === todayIso ? 'label text-indigo-700' : 'text-ink-500')}>
                {dayLabel(d)}
              </span>
            ))}
          </div>
          <div className="grid gap-x-3" style={{ gridTemplateColumns: '64px repeat(7, 1fr)' }}>
            <div className="relative" style={{ height: (DAY_END - DAY_START) / 60 * HOUR_H }}>
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className="caption text-ink-500 tnum absolute right-2 -translate-y-1/2" style={{ top: i * HOUR_H }}>
                  {hourLabel(i)}
                </span>
              ))}
            </div>
            {weekDays.map((d, dow) => (
              <div key={dow} className="relative" style={{ height: (DAY_END - DAY_START) / 60 * HOUR_H }}>
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={`h${i}`} className="absolute left-0 right-0 border-t border-line" style={{ top: i * HOUR_H }} aria-hidden />
                ))}
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={`m${i}`} className="absolute left-0 right-0 border-t" style={{ top: i * HOUR_H + HOUR_H / 2, borderColor: 'rgba(228,227,236,0.5)' }} aria-hidden />
                ))}
                {visibleEvents
                  .filter((e) => e.dow === dow)
                  .map((e) => {
                    const top = ((timeToMin(e.start) - DAY_START) / 60) * HOUR_H
                    const height = ((timeToMin(e.end) - timeToMin(e.start)) / 60) * HOUR_H
                    const clickable = Boolean(e.row)
                    return clickable ? (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => navigate(`/clinic/visit/${e.row!.id}`)}
                        className="absolute left-0.5 right-0.5 bg-indigo-100 text-indigo-900 rounded-lg px-1.5 py-1 text-left overflow-hidden hover:bg-indigo-200 transition-colors"
                        style={{ top, height }}
                        aria-label={`Open visit for ${e.patient}, ${e.start}`}
                      >
                        <span className="caption font-medium block truncate">{e.patient}</span>
                        <span className="caption tnum block truncate text-indigo-700">{e.start}</span>
                      </button>
                    ) : (
                      <div
                        key={e.id}
                        className="absolute left-0.5 right-0.5 bg-indigo-100 text-indigo-900 rounded-lg px-1.5 py-1 overflow-hidden"
                        style={{ top, height }}
                      >
                        <span className="caption font-medium block truncate">{e.patient}</span>
                        <span className="caption tnum block truncate text-indigo-700">{e.start}</span>
                      </div>
                    )
                  })}
                {visibleBlocks
                  .filter((b) => b.dow === dow)
                  .map((b) => {
                    const top = ((timeToMin(b.start) - DAY_START) / 60) * HOUR_H
                    const height = ((timeToMin(b.end) - timeToMin(b.start)) / 60) * HOUR_H
                    return (
                      <div key={b.id} className="hatch absolute left-0.5 right-0.5 rounded-lg px-1.5 py-1 overflow-hidden" style={{ top, height }} title={b.reason}>
                        <span className="caption text-ink-600 block truncate">{b.reason}</span>
                      </div>
                    )
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <BlockTimeModal
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        weekDays={weekDays}
        onSave={(b) => {
          setBlocks((list) => [...list, b])
          setBlockOpen(false)
          pushToast('Time blocked')
        }}
      />

      <SidePanel open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Schedule settings">
        <SettingsPanel doctor={doctor === DOCTORS[0] ? DOCTORS[1] : doctor} onDone={() => setSettingsOpen(false)} />
      </SidePanel>
    </div>
  )
}

function minToTime(min: number) {
  const h24 = Math.floor(min / 60)
  const m = min % 60
  const ap = h24 >= 12 ? 'pm' : 'am'
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${String(m).padStart(2, '0')} ${ap}`
}

function hourLabel(i: number) {
  return minToTime(DAY_START + i * 60)
}

function BlockTimeModal({
  open,
  onClose,
  weekDays,
  onSave,
}: {
  open: boolean
  onClose: () => void
  weekDays: Date[]
  onSave: (b: Block) => void
}) {
  const [dow, setDow] = useState(0)
  const [start, setStart] = useState('12:00 pm')
  const [end, setEnd] = useState('1:00 pm')
  const [reason, setReason] = useState('')
  const valid = timeToMin(end) > timeToMin(start) && reason.trim().length > 0

  return (
    <Modal open={open} onClose={onClose} title="Block time">
      <div className="flex flex-col gap-4">
        <div>
          <label className="label block mb-2" htmlFor="bt-day">
            Date
          </label>
          <select id="bt-day" className="input" value={dow} onChange={(e) => setDow(Number(e.target.value))}>
            {weekDays.map((d, i) => (
              <option key={i} value={i}>
                {dayLabel(d)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label block mb-2" htmlFor="bt-start">
              Start
            </label>
            <select id="bt-start" className="input" value={start} onChange={(e) => setStart(e.target.value)}>
              {SLOTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label block mb-2" htmlFor="bt-end">
              End
            </label>
            <select id="bt-end" className="input" value={end} onChange={(e) => setEnd(e.target.value)}>
              {SLOTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label block mb-2" htmlFor="bt-reason">
            Reason
          </label>
          <input id="bt-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Lunch break, admin time" />
        </div>
        <div className="flex flex-col-reverse sm:flex-row gap-3 mt-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>
            Discard
          </button>
          <button
            type="button"
            className="btn btn-primary flex-1"
            disabled={!valid}
            onClick={() => onSave({ id: `b${Date.now()}`, dow, start, end, reason: reason.trim() })}
          >
            Block time
          </button>
        </div>
      </div>
    </Modal>
  )
}

function SettingsPanel({ doctor, onDone }: { doctor: string; onDone: () => void }) {
  const [slot, setSlot] = useState<'15' | '20' | '30'>('30')
  const initial = [0, 1, 2, 3, 4].map((i) => ({ on: true, start: '8:00 am', end: '6:00 pm' }))
  initial.push({ on: true, start: '9:00 am', end: '2:00 pm' })
  initial.push({ on: false, start: '9:00 am', end: '2:00 pm' })
  const [days, setDays] = useState(initial)

  return (
    <div className="flex flex-col gap-5 pt-1">
      <p className="caption text-ink-500">Working hours for {doctor}</p>

      <div className="flex flex-col gap-2">
        {DAYS.map((d, i) => (
          <div key={d} className="flex items-center gap-3 bg-surface-soft rounded-tile p-3">
            <span className="label w-11 flex-none">{d}</span>
            <Switch
              on={days[i].on}
              label={`${d} working`}
              onChange={() => setDays((list) => list.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))}
            />
            <select
              className="input h-10 py-0 w-auto flex-1"
              aria-label={`${d} start`}
              value={days[i].start}
              disabled={!days[i].on}
              onChange={(e) => setDays((list) => list.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))}
            >
              {SLOTS.filter((s) => timeToMin(s) < timeToMin(days[i].end)).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              className="input h-10 py-0 w-auto flex-1"
              aria-label={`${d} end`}
              value={days[i].end}
              disabled={!days[i].on}
              onChange={(e) => setDays((list) => list.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))}
            >
              {SLOTS.filter((s) => timeToMin(s) > timeToMin(days[i].start)).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div>
        <p className="label">Slot length</p>
        <div role="group" aria-label="Slot length" className="inline-flex bg-surface-soft rounded-full p-1 mt-3">
          {(
            [
              { id: '15', label: '15 min' },
              { id: '20', label: '20 min' },
              { id: '30', label: '30 min' },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={slot === o.id}
              onClick={() => setSlot(o.id)}
              className={`h-10 px-4 rounded-full caption font-medium transition-colors ${slot === o.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <Button variant="primary" onClick={onDone}>
        Done
      </Button>
    </div>
  )
}

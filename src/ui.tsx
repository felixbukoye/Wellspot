import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertOctagon,
  AlertTriangle,
  Building2,
  CalendarDays,
  Check,
  Clock,
  Cross,
  Droplets,
  Heart,
  Hospital,
  Leaf,
  Pill,
  Stethoscope,
  Thermometer,
  ShieldCheck,
  UserX,
  X,
  DoorOpen,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import type { ApptStatus, Level } from './data'
import { cn, isoDate } from './lib'
import { useApp } from './store'

export const LEVELS: Record<Level, { label: string; icon: LucideIcon; solid: string; tint: string; ink: string }> = {
  emergency: { label: 'Emergency', icon: AlertOctagon, solid: '#D92D20', tint: '#FEF3F2', ink: '#B42318' },
  urgent: { label: 'Urgent', icon: AlertTriangle, solid: '#F79009', tint: '#FFF6E5', ink: '#B54708' },
  soon: { label: 'Soon', icon: Clock, solid: '#CA8A04', tint: '#FEF7DC', ink: '#854D0E' },
  self: { label: 'Self-care', icon: Leaf, solid: '#12A150', tint: '#E8F7EE', ink: '#0B6B38' },
}

const STATUS: Record<ApptStatus, { label: string; icon: LucideIcon; cls: string }> = {
  booked: { label: 'Booked', icon: CalendarDays, cls: 'bg-indigo-100 text-indigo-900' },
  checked_in: { label: 'Checked in', icon: DoorOpen, cls: 'bg-indigo-100 text-indigo-900' },
  completed: { label: 'Completed', icon: Check, cls: 'bg-[#ECEBF2] text-ink-600' },
  no_show: { label: 'No-show', icon: UserX, cls: 'bg-[#ECEBF2] text-ink-600' },
  cancelled: { label: 'Cancelled', icon: X, cls: 'bg-[#ECEBF2] text-ink-600' },
}

export function StatusBadge({ status }: { status: ApptStatus }) {
  const s = STATUS[status]
  const Icon = s.icon
  return (
    <span className={cn('inline-flex items-center gap-1.5 h-7 px-3 rounded-full caption font-medium', s.cls)}>
      <Icon size={14} strokeWidth={1.75} />
      {s.label}
    </span>
  )
}

export function UrgencyBadge({ level }: { level: Level }) {
  const l = LEVELS[level]
  const Icon = l.icon
  return (
    <span
      className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full caption font-medium"
      style={{ background: l.tint, color: l.ink }}
    >
      <Icon size={14} strokeWidth={1.75} style={{ color: l.solid }} />
      {l.label}
    </span>
  )
}

export function LevelIconCircle({ level, size = 44 }: { level: Level; size?: number }) {
  const l = LEVELS[level]
  const Icon = l.icon
  return (
    <span
      className="inline-flex items-center justify-center rounded-full text-white flex-none"
      style={{ width: size, height: size, background: l.solid }}
    >
      <Icon size={size * 0.5} strokeWidth={1.75} />
    </span>
  )
}

const OBJECT_ICONS: Record<string, LucideIcon> = {
  cross: Cross,
  stethoscope: Stethoscope,
  calendar: CalendarDays,
  heart: Heart,
  clinic: Hospital,
  shield: ShieldCheck,
}

export function Object3D({ name, size = 160, className }: { name: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    const Icon = OBJECT_ICONS[name] ?? Heart
    return (
      <div
        aria-hidden
        className={cn('rounded-card bg-indigo-100 flex items-center justify-center', className)}
        style={{ width: size, height: size }}
      >
        <Icon size={Math.round(size * 0.44)} strokeWidth={1.75} className="text-indigo-400" />
      </div>
    )
  }
  return (
    <img
      src={`/objects/${name}.webp`}
      alt=""
      aria-hidden
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={cn('select-none pointer-events-none', className)}
      style={{ width: size, height: size }}
    />
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="w-9 h-9 rounded-xl bg-indigo-600 grid place-items-center text-white flex-none">
        <Cross size={18} strokeWidth={0} fill="currentColor" />
      </span>
      <span className={cn('h3 tracking-[-0.01em]', light ? 'text-white' : 'text-ink-900')}>Wellspot</span>
    </span>
  )
}

export function EmergencyBanner() {
  return (
    <a
      href="tel:112"
      className="flex items-center gap-2 h-11 rounded-full bg-danger-tint text-danger-ink px-4 caption font-medium"
      aria-label="Emergency? Call 112"
    >
      <AlertOctagon size={16} strokeWidth={1.75} className="text-danger flex-none" />
      Emergency? Call 112.
    </a>
  )
}

export function Disclaimer({ className }: { className?: string }) {
  return <p className={cn('caption text-ink-500', className)}>Sola guides you to care. It does not diagnose.</p>
}

export function Stepper({ step, total, caption }: { step: number; total: number; caption: string }) {
  return (
    <div>
      <div className="h-1 rounded-full bg-indigo-100 overflow-hidden" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={total}>
        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${(step / total) * 100}%`, transition: 'width .18s ease-out' }} />
      </div>
      <p className="caption text-ink-500 mt-2">{caption}</p>
    </div>
  )
}

export function Chip({ selected, onClick, children, small }: { selected?: boolean; onClick?: () => void; children: ReactNode; small?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={cn('chip', small && 'chip-sm', selected && 'chip-selected')}>
      {selected && <Check size={small ? 14 : 16} strokeWidth={2} className="flex-none" />}
      {children}
    </button>
  )
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={cn('switch', on ? 'switch-on' : 'switch-off')}
    >
      <span className="switch-thumb" style={{ left: on ? 22 : 2 }} />
    </button>
  )
}

export function SeveritySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const pct = ((value - 1) / 9) * 100
  return (
    <div className="w-full">
      <div className="relative h-9">
        <span
          className="absolute top-0 bg-indigo-600 text-white caption font-medium px-2.5 py-1 rounded-full tnum"
          style={{ left: `clamp(0px, calc(${pct}% - 22px), calc(100% - 44px))` }}
        >
          {value}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider"
        style={{ '--val': `${pct}%` } as CSSProperties}
        aria-label="Severity from 1 to 10"
      />
      <div className="flex justify-between caption text-ink-500 mt-1">
        <span>Mild</span>
        <span>Severe</span>
      </div>
    </div>
  )
}

export function Thinking() {
  return (
    <div className="flex items-center gap-1.5 py-3 px-4" aria-label="Sola is thinking">
      <span className="thinking-dot" />
      <span className="thinking-dot" style={{ animationDelay: '0.2s' }} />
      <span className="thinking-dot" style={{ animationDelay: '0.4s' }} />
    </div>
  )
}

export function SolaAvatar({ size = 32 }: { size?: number }) {
  return (
    <span
      className="rounded-full bg-indigo-600 grid place-items-center text-white flex-none"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Sparkles size={size * 0.5} strokeWidth={1.75} />
    </span>
  )
}

export function CareRow({ icon, label }: { icon: string; label: string }) {
  const icons: Record<string, LucideIcon> = {
    calendar: CalendarDays,
    clock: Clock,
    pill: Pill,
    thermometer: Thermometer,
    droplet: Droplets,
    leaf: Leaf,
  }
  const Icon = icons[icon] ?? CalendarDays
  return (
    <div className="flex items-center gap-3">
      <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none">
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <span className="body">{label}</span>
    </div>
  )
}

function useEscClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEscClose(open, onClose)
  if (!open) return null
  return createPortal(
    <>
      <div className="fixed inset-0 z-40 bg-[rgba(20,18,31,0.48)] anim-fade" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="pointer-events-auto w-full md:max-w-[480px] bg-surface rounded-t-modal md:rounded-modal p-6 max-h-[88dvh] overflow-y-auto anim-sheet"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="h3">{title}</h3>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={20} strokeWidth={1.75} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </>,
    document.body,
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEscClose(open, onClose)
  if (!open) return null
  return createPortal(
    <>
      <div className="fixed inset-0 z-40 bg-[rgba(20,18,31,0.48)] anim-fade" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex justify-end pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="pointer-events-auto bg-surface w-full h-[90dvh] rounded-t-[32px] md:w-[440px] md:h-dvh md:rounded-l-[32px] md:rounded-tr-none overflow-y-auto"
        >
          <div className="sticky top-0 bg-surface/95 backdrop-blur z-10">
            <div className="pt-2 md:hidden">
              <div className="w-12 h-1 rounded-full bg-line mx-auto" />
            </div>
            <div className="flex items-center justify-between px-5 py-3">
              <h3 className="h3">{title}</h3>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>
          </div>
          <div className="px-5 pb-8">{children}</div>
        </div>
      </div>
    </>,
    document.body,
  )
}

export function Toasts() {
  const { toasts } = useApp()
  if (!toasts.length) return null
  return (
    <div className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-8 z-[70] flex flex-col items-center gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="anim-sheet bg-ink-900 text-white body px-5 py-3 rounded-full shadow-e2 max-w-[90vw]">
          {t.text}
        </div>
      ))}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-2xl', className)} />
}

export function ClinicCardSkeleton() {
  return (
    <div className="card p-5 md:p-6">
      <div className="flex gap-4">
        <Skeleton className="w-[72px] h-[72px]" />
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
      <div className="flex justify-between mt-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
    </div>
  )
}

export function EmptyState({
  object,
  title,
  body,
  action,
}: {
  object: string
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4">
      <Object3D name={object} size={140} />
      <h3 className="h3 mt-4">{title}</h3>
      <p className="body text-ink-600 mt-1 max-w-[36ch]">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setMatch(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [query])
  return match
}

export function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function todayLong() {
  const d = new Date()
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`
}

export function isPast(iso: string) {
  return iso < isoDate(new Date())
}

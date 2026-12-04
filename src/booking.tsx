import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronDown, Clock, MapPin, Sparkles } from 'lucide-react'
import { clinicById, CLINIC_AREAS, SPECIALTY_LABELS, type Clinic, type Specialty } from './data'
import { cn, fmtDate, fmtPrice } from './lib'

/* Booking stepper: Time, Details, Payment. Shown on S14 to S16 only */
export function BookingStepper({ step }: { step: 1 | 2 | 3 }) {
  const steps = ['Time', 'Details', 'Payment']
  return (
    <ol className="flex items-center gap-2" aria-label="Booking progress">
      {steps.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3
        const done = n < step
        const active = n === step
        return (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span className={cn('h-1 w-8 md:w-12 rounded-full', done ? 'bg-indigo-600' : 'bg-indigo-100')} aria-hidden />}
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  'w-7 h-7 rounded-full grid place-items-center tnum transition-colors',
                  done && 'bg-indigo-600 text-white',
                  active && 'bg-indigo-600 text-white ring-4 ring-indigo-100',
                  !done && !active && 'bg-indigo-100 text-ink-500',
                )}
                aria-current={active ? 'step' : undefined}
              >
                {done ? <Check size={14} strokeWidth={2} /> : n}
              </span>
              <span className={cn('caption', active || done ? 'text-ink-900 font-medium' : 'text-ink-500')}>{label}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/* Sticky summary card used on S14 and S15 */
export function BookingSummary({
  clinicId,
  doctor,
  date,
  time,
  price,
  reason,
  children,
}: {
  clinicId: string
  doctor: string
  date: string
  time: string
  price: number
  reason?: string
  children?: ReactNode
}) {
  const clinic = clinicById(clinicId)
  return (
    <div className="card p-5">
      <p className="caption text-ink-500">Visit summary</p>
      <div className="mt-2">
        <Row label="Clinic" value={clinic?.name ?? ''} />
        <Row label="Doctor" value={doctor} />
        <Row label="Day" value={fmtDate(date)} />
        <Row label="Time" value={time} />
        {reason && <Row label="Reason" value={reason} />}
        <Row label="Price" value={fmtPrice(price)} last />
      </div>
      {children}
    </div>
  )
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 py-2.5', !last && 'border-b border-line')}>
      <span className="caption text-ink-500 pt-0.5 flex-none">{label}</span>
      <span className="label text-right">{value}</span>
    </div>
  )
}

/* Filter chip with a small popover */
export interface Filters {
  spec: 'all' | Specialty
  area: 'all' | string
  today: boolean
  price: 'any' | 'lt15' | '15to20' | 'gt20'
  hmo: boolean
}

export const defaultFilters: Filters = { spec: 'all', area: 'all', today: false, price: 'any', hmo: false }

export function filterCount(f: Filters, key: keyof Filters) {
  const v = f[key]
  if (typeof v === 'boolean') return v ? 1 : 0
  if (v === 'all' || v === 'any') return 0
  return 1
}

export function FilterChip({
  label,
  active,
  selectedCount,
  open,
  onToggle,
  children,
}: {
  label: string
  active?: boolean
  selectedCount?: number
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <div className="relative flex-none">
      <button type="button" onClick={onToggle} aria-expanded={open} className={cn('chip', Boolean(active || selectedCount) && 'chip-selected')}>
        {label}
        {selectedCount ? (
          <span className="tnum bg-indigo-600 text-white rounded-full text-[10px] leading-4 px-1.5 font-semibold">{selectedCount}</span>
        ) : null}
        <ChevronDown size={14} strokeWidth={1.75} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute z-30 top-12 left-0 bg-surface rounded-card shadow-e2 p-4 min-w-[220px] anim-pop">{children}</div>
      )}
    </div>
  )
}

export function OptionRow({ selected, onClick, label }: { selected: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={cn('chip w-full justify-start', selected && 'chip-selected')}>
      {selected && <Check size={14} strokeWidth={2} className="flex-none" />}
      {label}
    </button>
  )
}

export const PRICE_OPTIONS: { id: Filters['price']; label: string }[] = [
  { id: 'any', label: 'Any price' },
  { id: 'lt15', label: 'Under ₦15,000' },
  { id: '15to20', label: '₦15,000 to ₦20,000' },
  { id: 'gt20', label: 'Above ₦20,000' },
]

export function priceMatches(price: number, f: Filters) {
  if (f.price === 'lt15') return price < 15000
  if (f.price === '15to20') return price >= 15000 && price <= 20000
  if (f.price === 'gt20') return price > 20000
  return true
}

/* Static stylised map in indigo tints with pins, no external tiles */
export function StaticMap({
  clinics,
  className,
  onPinClick,
  recommendedId,
}: {
  clinics: Clinic[]
  className?: string
  onPinClick?: (id: string) => void
  recommendedId?: string
}) {
  return (
    <div className={cn('relative overflow-hidden rounded-card bg-indigo-50', className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden>
        <rect width="100" height="100" fill="#F3F1FF" />
        {/* water along the bottom left coast */}
        <path d="M0 88 Q28 78 46 92 Q52 97 60 100 L0 100 Z" fill="#D4CEFF" opacity="0.7" />
        {/* roads */}
        <g stroke="#E4E3EC" strokeWidth="1.6" fill="none">
          <path d="M0 30 Q40 26 100 34" />
          <path d="M0 58 Q50 52 100 62" />
          <path d="M24 0 Q30 40 20 100" />
          <path d="M56 0 Q60 44 52 100" />
          <path d="M82 0 Q84 40 88 100" />
        </g>
        <g stroke="#E8E5FF" strokeWidth="0.8" fill="none">
          <path d="M0 16 Q48 12 100 18" />
          <path d="M0 44 Q44 40 100 48" />
          <path d="M0 74 Q40 68 100 80" />
          <path d="M38 0 Q40 36 34 100" />
          <path d="M70 0 Q74 44 68 100" />
        </g>
      </svg>
      {clinics.map((c) => {
        const recommended = c.id === recommendedId
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onPinClick?.(c.id)}
            aria-label={`${c.name}, ${c.area}`}
            title={`${c.name} · ${fmtPrice(c.price)}`}
            className="absolute -translate-x-1/2 -translate-y-full group"
            style={{ left: `${c.mapPos.x}%`, top: `${c.mapPos.y}%` }}
          >
            <span
              className={cn(
                'flex items-center gap-1 h-7 pl-1.5 pr-2.5 rounded-full text-[11px] font-medium shadow-e2 transition-colors',
                recommended ? 'bg-indigo-600 text-white' : 'bg-surface text-indigo-900 hover:bg-indigo-50',
              )}
            >
              {recommended && <Sparkles size={12} strokeWidth={1.75} />}
              <MapPin size={12} strokeWidth={1.75} className={recommended ? 'text-white' : 'text-indigo-600'} />
              <span className="max-w-[110px] truncate">{c.name.replace(' Community', '').replace(' Hospital', '').replace(' Clinic', '').replace(' Centre', '')}</span>
            </span>
          </button>
        )
      })}
      <span className="absolute bottom-2 left-3 caption text-indigo-900">Lekki peninsula</span>
    </div>
  )
}

/* Drawer holding open popover closes on outside click */
export function useClickAway(onAway: () => void) {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onAway()
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [onAway])
  return ref
}

export function AreaOptions({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <OptionRow label="All areas" selected={value === 'all'} onClick={() => onPick('all')} />
      {CLINIC_AREAS.map((a) => (
        <OptionRow key={a} label={a} selected={value === a} onClick={() => onPick(a)} />
      ))}
    </div>
  )
}

export function SpecialtyOptions({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const specs = Object.entries(SPECIALTY_LABELS)
  return (
    <div className="flex flex-col gap-2">
      <OptionRow label="All specialties" selected={value === 'all'} onClick={() => onPick('all')} />
      {specs.map(([id, label]) => (
        <OptionRow key={id} label={label} selected={value === id} onClick={() => onPick(id)} />
      ))}
    </div>
  )
}

export function ClinicMiniRow({ clinicId }: { clinicId: string }) {
  const clinic = clinicById(clinicId)
  const navigate = useNavigate()
  if (!clinic) return null
  return (
    <button type="button" onClick={() => navigate(`/app/care/${clinic.id}`)} className="w-full text-left flex items-center gap-2 caption text-indigo-700 pt-3">
      <Clock size={14} strokeWidth={1.75} className="flex-none" />
      {clinic.name}
    </button>
  )
}

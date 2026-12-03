import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useApp } from '../store'
import { ClinicCard } from '../components'
import { CLINICS, SPECIALTY_LABELS, type Specialty } from '../data'
import { ClinicCardSkeleton, Disclaimer, EmptyState, EmergencyBanner } from '../ui'
import { cn } from '../lib'

const FILTERS: { id: 'all' | Specialty; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'general', label: 'GP' },
  { id: 'paediatrics', label: 'Paediatrics' },
  { id: 'dermatology', label: 'Dermatology' },
  { id: 'ent', label: 'ENT' },
  { id: 'internal', label: 'Internal medicine' },
]

const VALID_SPECS: readonly string[] = ['general', 'paediatrics', 'dermatology', 'ent', 'internal']

export function FindCare() {
  const location = useLocation()
  const [params] = useSearchParams()
  const { triage } = useApp()
  const [query, setQuery] = useState('')
  const [spec, setSpec] = useState<'all' | Specialty>('all')
  const [sort, setSort] = useState<'distance' | 'price'>('distance')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 700)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const specParam = params.get('specialty')
    if (specParam && VALID_SPECS.includes(specParam)) setSpec(specParam as Specialty)
  }, [params])

  useEffect(() => {
    if ((location.state as { clear?: boolean } | null)?.clear) {
      setQuery('')
      setSpec('all')
    }
  }, [location.state])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    let out = CLINICS.filter((c) => {
      if (spec !== 'all' && !c.specialties.includes(spec)) return false
      if (!q) return true
      const hay = [c.name, c.area, c.address, ...c.specialties.map((s) => SPECIALTY_LABELS[s])].join(' ').toLowerCase()
      return hay.includes(q)
    })
    out = [...out].sort((a, b) => (sort === 'price' ? a.price - b.price : a.distanceMin - b.distanceMin))
    return out
  }, [query, spec, sort])

  const recommendedIds = triage && triage.level !== 'unsure' && triage.level !== 'emergency' ? triage.recommended : []
  const showRecommended = recommendedIds.length > 0 && !query.trim() && spec === 'all'

  return (
    <div className="flex flex-col gap-5">
      <EmergencyBanner />
      <h1 className="h1 hidden md:block">Find care</h1>
      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <div className="search-pill flex-1">
          <input
            aria-label="Search clinics, areas or specialties"
            placeholder="Search clinics, areas or specialties"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
            }}
          />
        </div>
        <button type="button" className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-surface-soft caption text-ink-600 self-start md:self-auto">
          <MapPin size={16} strokeWidth={1.75} className="text-indigo-600" />
          Current location · Lekki, Lagos
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" onClick={() => setSpec(f.id)} aria-pressed={spec === f.id} className={cn('chip', spec === f.id && 'chip-selected')}>
            {f.label}
          </button>
        ))}
        <span className="w-px bg-line self-stretch mx-1 flex-none" />
        <button type="button" onClick={() => setSort('distance')} aria-pressed={sort === 'distance'} className={cn('chip', sort === 'distance' && 'chip-selected')}>
          Distance
        </button>
        <button type="button" onClick={() => setSort('price')} aria-pressed={sort === 'price'} className={cn('chip', sort === 'price' && 'chip-selected')}>
          Price
        </button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          <ClinicCardSkeleton />
          <ClinicCardSkeleton />
          <ClinicCardSkeleton />
          <ClinicCardSkeleton />
        </div>
      ) : list.length ? (
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          {list.map((c) => (
            <ClinicCard key={c.id} clinic={c} recommended={showRecommended && recommendedIds.includes(c.id)} />
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            object="clinic"
            title="No clinic matches that search."
            body="Try another area or specialty."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setQuery('')
                  setSpec('all')
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      )}

      <Disclaimer />
    </div>
  )
}

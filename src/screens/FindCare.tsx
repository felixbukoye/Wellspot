import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { LayoutGrid, Map as MapIcon, MapPin } from 'lucide-react'
import { useApp } from '../store'
import { ClinicCard } from '../components'
import { ClinicCardSkeleton, Disclaimer, EmptyState, EmergencyBanner, SearchPill } from '../ui'
import { CLINICS, SPECIALTY_LABELS, type Specialty } from '../data'
import { cn } from '../lib'
import {
  AreaOptions,
  defaultFilters,
  FilterChip,
  filterCount,
  OptionRow,
  PRICE_OPTIONS,
  priceMatches,
  SpecialtyOptions,
  StaticMap,
  useClickAway,
  type Filters,
} from '../booking'

type FilterKey = 'spec' | 'area' | 'today' | 'price' | 'hmo'

export function FindCare() {
  const location = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { triage } = useApp()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [view, setView] = useState<'list' | 'map'>('list')
  const [openChip, setOpenChip] = useState<FilterKey | null>(null)
  const [loading, setLoading] = useState(true)

  const chipsRef = useClickAway(() => setOpenChip(null))

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 700)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const specParam = params.get('specialty')
    if (specParam && ['general', 'paediatrics', 'dermatology', 'ent', 'internal'].includes(specParam)) {
      setFilters((f) => ({ ...f, spec: specParam as Specialty }))
    }
    if (params.get('state') === 'empty') {
      setFilters({ spec: 'all', area: 'all', today: false, price: 'any', hmo: true })
    }
  }, [params])

  useEffect(() => {
    if ((location.state as { clear?: boolean } | null)?.clear) {
      setQuery('')
      setFilters(defaultFilters)
    }
  }, [location.state])

  const recommendedIds = triage && triage.level !== 'unsure' && triage.level !== 'emergency' ? triage.recommended : []
  const fromResult = recommendedIds.length > 0 && !query.trim() && filters.spec === 'all' && filters.area === 'all' && !filters.today && filters.price === 'any' && !filters.hmo

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const out = CLINICS.filter((c) => {
      if (filters.spec !== 'all' && !c.specialties.includes(filters.spec)) return false
      if (filters.area !== 'all' && c.area !== filters.area) return false
      if (filters.today && !c.availableToday) return false
      if (filters.hmo && !c.hmo) return false
      if (!priceMatches(c.price, filters)) return false
      if (!q) return true
      const hay = [c.name, c.area, c.address, ...c.specialties.map((s) => SPECIALTY_LABELS[s])].join(' ').toLowerCase()
      return hay.includes(q)
    })
    return [...out].sort((a, b) => {
      const aRec = fromResult && recommendedIds.includes(a.id) ? 0 : 1
      const bRec = fromResult && recommendedIds.includes(b.id) ? 0 : 1
      return aRec - bRec || a.distanceMin - b.distanceMin
    })
  }, [query, filters, fromResult, recommendedIds])

  const forceEmpty = params.get('state') === 'empty'
  const showList = view === 'list'
  const showMap = view === 'map'

  function pick(key: FilterKey, value: Filters[FilterKey]) {
    setFilters((f) => ({ ...f, [key]: value }))
    setOpenChip(null)
  }

  const chips: { id: FilterKey; label: string }[] = [
    { id: 'spec', label: 'Specialty' },
    { id: 'area', label: 'Area' },
    { id: 'today', label: 'Available today' },
    { id: 'price', label: 'Price' },
    { id: 'hmo', label: 'HMO' },
  ]

  return (
    <div className="flex flex-col gap-5">
      <EmergencyBanner />
      <h1 className="h1 hidden md:block">Find care</h1>

      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex-1">
          <SearchPill
            value={query}
            onChange={setQuery}
            placeholder="Search clinics, areas or specialties"
            label="Search clinics, areas or specialties"
          />
        </div>
        <div className="hidden md:flex items-center gap-2 caption text-ink-600 self-start md:self-auto">
          <MapPin size={16} strokeWidth={1.75} className="text-indigo-600" />
          Lekki, Lagos
        </div>
        <div className="md:hidden inline-flex bg-surface-soft rounded-full p-1 self-start" role="group" aria-label="List or map view">
          <button
            type="button"
            onClick={() => setView('list')}
            aria-pressed={view === 'list'}
            className={cn('h-10 px-4 rounded-full caption font-medium inline-flex items-center gap-1.5', view === 'list' ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600')}
          >
            <LayoutGrid size={14} strokeWidth={1.75} />
            List
          </button>
          <button
            type="button"
            onClick={() => setView('map')}
            aria-pressed={view === 'map'}
            className={cn('h-10 px-4 rounded-full caption font-medium inline-flex items-center gap-1.5', view === 'map' ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600')}
          >
            <MapIcon size={14} strokeWidth={1.75} />
            Map
          </button>
        </div>
      </div>

      <div ref={chipsRef} className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {chips.map((c) => (
          <FilterChip
            key={c.id}
            label={c.label}
            open={openChip === c.id}
            selectedCount={filterCount(filters, c.id)}
            active={c.id === 'today' && filters.today}
            onToggle={() => setOpenChip(openChip === c.id ? null : c.id)}
          >
            {c.id === 'spec' && <SpecialtyOptions value={filters.spec} onPick={(v) => pick('spec', v as Filters['spec'])} />}
            {c.id === 'area' && <AreaOptions value={filters.area} onPick={(v) => pick('area', v)} />}
            {c.id === 'today' && (
              <div className="flex flex-col gap-2">
                <OptionRow label="Any day" selected={!filters.today} onClick={() => pick('today', false)} />
                <OptionRow label="Available today" selected={filters.today} onClick={() => pick('today', true)} />
              </div>
            )}
            {c.id === 'price' && (
              <div className="flex flex-col gap-2">
                {PRICE_OPTIONS.map((p) => (
                  <OptionRow key={p.id} label={p.label} selected={filters.price === p.id} onClick={() => pick('price', p.id)} />
                ))}
              </div>
            )}
            {c.id === 'hmo' && (
              <div className="flex flex-col gap-2">
                <OptionRow label="Any payment" selected={!filters.hmo} onClick={() => pick('hmo', false)} />
                <OptionRow label="Accepts HMO" selected={filters.hmo} onClick={() => pick('hmo', true)} />
              </div>
            )}
          </FilterChip>
        ))}
      </div>

      {loading ? (
        <div className="mx-3 md:mx-0 min-w-0 max-w-full">
          <div className="grid md:grid-cols-2 gap-3 md:gap-4">
            <ClinicCardSkeleton />
            <ClinicCardSkeleton />
            <ClinicCardSkeleton />
          </div>
        </div>
      ) : forceEmpty || list.length === 0 ? (
        <div className="card">
          <EmptyState
            object="clipboard"
            title="No clinics match these filters"
            action={
              <div className="flex flex-col sm:flex-row gap-3">
                <button type="button" className="btn btn-secondary" onClick={() => { setFilters(defaultFilters); setQuery('') }}>
                  Clear filters
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => pick('area', 'all')}>
                  Widen area
                </button>
              </div>
            }
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-5 md:gap-6 items-start">
          {/* Dedicated container for the clinic list: uniform page side margins, cards fill it, nothing inside can widen the page */}
          <div className={cn('md:col-span-5 mx-3 md:mx-0 min-w-0 max-w-full', !showList && 'hidden md:block')}>
            <div className="flex flex-col gap-3 md:gap-4 min-w-0 max-w-full">
              {list.map((c) => (
                <ClinicCard key={c.id} clinic={c} recommended={fromResult && recommendedIds.includes(c.id)} />
              ))}
            </div>
          </div>
          <div className={cn('md:col-span-7 min-w-0 max-w-full', !showMap && 'hidden md:block')}>
            <StaticMap
              clinics={list}
              recommendedId={fromResult ? recommendedIds[0] : undefined}
              onPinClick={(id) => navigate(`/app/care/${id}`)}
              className="md:sticky md:top-24 h-[420px] md:h-[520px]"
            />
            <p className="caption text-ink-500 mt-2 md:hidden">Tap a pin to open the clinic.</p>
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  )
}

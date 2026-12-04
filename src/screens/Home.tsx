import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Baby, ChevronRight, Ear, MapPin, ScanFace, Sparkles, Stethoscope, Users } from 'lucide-react'
import { useApp } from '../store'
import { triageFromCase } from '../sola'
import { clinicById, type Appointment, type CaseRecord, type Specialty } from '../data'
import { Object3D, SearchPill, UrgencyBadge } from '../ui'
import { cn, fmtDate, isoDate, slotToMin } from '../lib'

const SPECIALTY_TILES: { id: Specialty; label: string; icon: typeof Stethoscope }[] = [
  { id: 'general', label: 'General', icon: Stethoscope },
  { id: 'paediatrics', label: 'Children', icon: Baby },
  { id: 'dermatology', label: 'Skin', icon: ScanFace },
  { id: 'ent', label: 'Ear nose throat', icon: Ear },
]

export function Home() {
  const { session, appointments, cases, setTriage } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isNew = params.get('state') === 'new'
  const todayIso = isoDate(new Date())

  const upcoming = useMemo(() => {
    return appointments
      .filter((a) => (a.status === 'booked' || a.status === 'checked_in') && a.date >= todayIso)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : slotToMin(a.time) - slotToMin(b.time)))[0]
  }, [appointments, todayIso])

  const recent = isNew ? [] : cases.slice(0, 2)
  const showSeeAll = !isNew && cases.length > 0

  function openCase(c: CaseRecord) {
    setTriage(triageFromCase(c))
    navigate('/app/check/result')
  }

  return (
    <div className="flex flex-col gap-5 md:grid md:grid-cols-12 md:gap-6">
      {upcoming && !isNew && <UpcomingCard appt={upcoming} className="-mt-[36px] md:hidden" />}

      <div className="md:col-span-8 flex flex-col gap-5">
        <SearchPill
          value=""
          onChange={() => undefined}
          placeholder="Search clinics or specialties"
          label="Search clinics or specialties"
          onFocus={() => navigate('/app/care')}
        />

        <span className="chip cursor-default self-start">
          <MapPin size={16} strokeWidth={1.75} className="text-indigo-600" />
          Lekki, Lagos
        </span>

        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/app/check"
            className="rounded-card bg-indigo-50 p-5 md:p-6 flex flex-col row-span-2 min-h-[210px] md:min-h-[232px]"
          >
            <h2 className="h3">Check my symptoms</h2>
            <p className="caption text-ink-500 mt-1">About 2 minutes</p>
            <Object3D name="cross" size={112} className="self-end mt-auto" />
          </Link>
          <Link to="/app/care" className="card p-4 md:p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-tile bg-indigo-100 grid place-items-center text-indigo-400 flex-none" aria-hidden>
              <Stethoscope size={20} strokeWidth={1.75} />
            </span>
            <h3 className="h3">Find care</h3>
          </Link>
          <Link to="/app/check" state={{ for: 'someone' }} className="card p-4 md:p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-tile bg-indigo-100 grid place-items-center text-indigo-400 flex-none" aria-hidden>
              <Users size={20} strokeWidth={1.75} />
            </span>
            <h3 className="h3">For someone else</h3>
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-2 md:gap-3">
          {SPECIALTY_TILES.map((s) => (
            <Link
              key={s.id}
              to={`/app/care?specialty=${s.id}`}
              className="rounded-tile bg-surface-soft py-3 px-2 flex flex-col items-center gap-1.5 text-center hover:bg-indigo-50 transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-indigo-100 grid place-items-center text-indigo-400 flex-none" aria-hidden>
                <s.icon size={18} strokeWidth={1.75} />
              </span>
              <span className="caption text-ink-900 leading-4">{s.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="md:col-span-4 flex flex-col gap-5 md:mt-0">
        {upcoming && !isNew && <UpcomingCard appt={upcoming} className="hidden md:block" />}

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="h3">Recent checks</h2>
            {showSeeAll && (
              <Link to="/app/history" className="btn btn-compact btn-ghost">
                See all
              </Link>
            )}
          </div>
          {recent.length ? (
            <div className="card overflow-hidden">
              {recent.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openCase(c)}
                  className="w-full text-left p-4 flex items-center gap-3 border-b border-line last:border-b-0 hover:bg-indigo-50 transition-colors"
                >
                  <span className="flex-1 min-w-0">
                    <span className="label block truncate">{c.complaint}</span>
                    <span className="caption text-ink-500 tnum block mt-0.5">{fmtDate(isoDate(new Date(c.createdAt)))}</span>
                  </span>
                  <LevelBadge level={c.level} />
                  <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500 flex-none" />
                </button>
              ))}
            </div>
          ) : (
            <div className="card p-6">
              <h3 className="h3">No checks yet</h3>
              <button type="button" className="btn btn-primary mt-4" onClick={() => navigate('/app/check')}>
                Check my symptoms
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function LevelBadge({ level }: { level: CaseRecord['level'] }) {
  if (level === 'unsure') {
    return (
      <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium flex-none">
        <Sparkles size={14} strokeWidth={1.75} />
        Not sure
      </span>
    )
  }
  return <UrgencyBadge level={level} />
}

function UpcomingCard({ appt, className }: { appt: Appointment; className?: string }) {
  const navigate = useNavigate()
  const clinic = clinicById(appt.clinicId)
  return (
    <button
      type="button"
      onClick={() => navigate(`/app/appointments/${appt.id}`)}
      className={cn('w-full bg-surface rounded-card p-4 md:p-5 flex items-center gap-3 text-left shadow-e2', className)}
    >
      <img
        src={clinic?.photo ?? '/img/clinic-interior.jpg'}
        alt=""
        aria-hidden
        className="w-12 h-12 rounded-tile object-cover flex-none bg-indigo-50"
        loading="lazy"
      />
      <span className="flex-1 min-w-0">
        <span className="label tnum block">{fmtDate(appt.date)}, {appt.time}</span>
        <span className="h3 block truncate mt-0.5">{clinic?.name}</span>
        <span className="caption text-ink-500 block mt-0.5">{appt.doctor}</span>
      </span>
      <ChevronRight size={18} strokeWidth={1.75} className="text-ink-500 flex-none" />
    </button>
  )
}

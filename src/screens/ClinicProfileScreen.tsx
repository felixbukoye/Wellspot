import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, MapPin } from 'lucide-react'
import { useApp } from '../store'
import { clinicById, weekHoursFor } from '../data'
import { Disclaimer, EmergencyBanner } from '../ui'
import { StaticMap } from '../booking'
import { DoctorAvatar } from '../components'
import { fmtDate, fmtPrice, nextFreeSlot } from '../lib'

export function ClinicProfileScreen() {
  const { clinicId } = useParams()
  const navigate = useNavigate()
  const { triage } = useApp()
  const clinic = clinicById(clinicId ?? '')
  if (!clinic) return <Navigate to="/app/care" replace />
  const slot = nextFreeSlot(clinic.id)
  const recommended = Boolean(triage && triage.level !== 'unsure' && triage.level !== 'emergency' && triage.recommended.includes(clinic.id))
  const hours = weekHoursFor(clinic)
  const mainPhoto = clinic.photo ?? '/img/clinic-interior.jpg'

  return (
    <div className="flex flex-col gap-5 pb-32 md:pb-12">
      <EmergencyBanner />
      <div>
        <button type="button" onClick={() => navigate('/app/care')} aria-label="Back to Find care" className="icon-btn -ml-2">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </button>
      </div>

      <div className="grid md:grid-cols-12 gap-5 md:gap-6 items-start">
        <div className="md:col-span-8 flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-2">
            <img src={mainPhoto} alt={`Inside ${clinic.name}`} className="rounded-tile object-cover h-36 md:h-48 col-span-2 w-full bg-indigo-50" />
            <img src="/img/clinic-interior.jpg" alt="" aria-hidden className="rounded-tile object-cover h-36 md:h-48 w-full bg-indigo-50" loading="lazy" />
            <img src="/img/clinic-lekki.jpg" alt="" aria-hidden className="rounded-tile object-cover h-36 md:h-48 col-span-3 w-full bg-indigo-50" loading="lazy" />
          </div>

          <div className="card p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="h2">{clinic.name}</h1>
                <p className="caption text-ink-500 mt-1 flex items-center gap-1">
                  <MapPin size={14} strokeWidth={1.75} className="flex-none" />
                  {clinic.area} · {clinic.distanceMin} min away
                </p>
              </div>
              {recommended && (
                <p className="caption text-indigo-900 bg-indigo-100 inline-flex items-center h-7 px-3 rounded-full font-medium">Recommended by Sola</p>
              )}
            </div>
            <h2 className="h3 mt-3">About</h2>
            <p className="body text-ink-600 mt-1 line-clamp-2">{clinic.about}</p>
          </div>

          <div className="card p-5 md:p-6">
            <h2 className="h3">Services and prices</h2>
            <div className="grid sm:grid-cols-2 gap-x-8 mt-2">
              {clinic.prices.map((p, i) => (
                <div key={p.label} className={cnRow(i, clinic.prices.length)}>
                  <span className="body">{p.label}</span>
                  <span className="label tnum">{fmtPrice(p.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 md:p-6">
            <h2 className="h3">Doctors</h2>
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              {clinic.doctors.map((d) => (
                <div key={d.name} className="bg-surface-soft rounded-tile p-4 flex flex-col items-center text-center">
                  <DoctorAvatar name={d.name} photo={d.photo} size={64} />
                  <p className="label mt-3">{d.name}</p>
                  <p className="caption text-ink-500 mt-0.5">{d.role}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 md:p-6">
            <h2 className="h3">Opening hours</h2>
            <div className="mt-2">
              {hours.map((r, i) => (
                <div key={r.day} className={`flex items-center justify-between py-3 ${i < hours.length - 1 ? 'border-b border-line' : ''}`}>
                  <span className="body">{r.day}</span>
                  <span className="label tnum text-ink-600">{r.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="h3 mb-3">Location</h2>
            <StaticMap clinics={[clinic]} className="h-[260px]" />
            <p className="caption text-ink-500 mt-2">{clinic.address}</p>
          </div>
        </div>

        <div className="md:col-span-4 hidden md:block">
          <div className="card p-6 md:sticky md:top-24">
            <p className="caption text-ink-500">GP consultation</p>
            <p className="h2 tnum mt-1">{fmtPrice(clinic.price)}</p>
            <p className="caption text-ink-600 tnum mt-2 flex items-center gap-1.5">
              <Clock size={14} strokeWidth={1.75} className="flex-none" />
              Next: {fmtDate(slot.date)}, {slot.time}
            </p>
            <Link to={`/app/care/${clinic.id}/book`} className="btn btn-primary w-full mt-5">
              Book now
            </Link>
            <p className="caption text-ink-500 mt-3">{clinic.hours}</p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-24 left-4 right-4 md:hidden z-30 bg-surface rounded-card shadow-e2 p-4 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="label tnum">{fmtPrice(clinic.price)}</p>
          <p className="caption text-ink-500 tnum truncate">Next: {fmtDate(slot.date)}, {slot.time}</p>
        </div>
        <Link to={`/app/care/${clinic.id}/book`} className="btn btn-primary flex-none">
          Book now
        </Link>
      </div>

      <Disclaimer />
    </div>
  )
}

function cnRow(i: number, total: number) {
  const last = i === total - 1 || (total % 2 === 1 && i === total - 2)
  return `flex items-center justify-between py-3 ${last ? '' : 'border-b border-line'}`
}

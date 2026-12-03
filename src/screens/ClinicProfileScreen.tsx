import { Link, Navigate, useParams } from 'react-router-dom'
import { Check, Clock, MapPin, Phone } from 'lucide-react'
import { useApp } from '../store'
import { clinicById, SPECIALTY_LABELS } from '../data'
import { Disclaimer, EmergencyBanner } from '../ui'
import { ClinicLogo } from '../components'
import { fmtDate, fmtPrice, nextFreeSlot } from '../lib'

export function ClinicProfileScreen() {
  const { clinicId } = useParams()
  const { triage } = useApp()
  const clinic = clinicById(clinicId ?? '')
  if (!clinic) return <Navigate to="/app/care" replace />
  const slot = nextFreeSlot(clinic.id)
  const recommended = Boolean(triage && triage.level !== 'unsure' && triage.level !== 'emergency' && triage.recommended.includes(clinic.id))

  return (
    <div className="flex flex-col gap-5">
      <EmergencyBanner />
      <div className="card p-5 md:p-6">
        <div className="flex gap-4 items-start">
          <ClinicLogo id={clinic.id} size={72} />
          <div className="min-w-0">
            <h1 className="h2">{clinic.name}</h1>
            <p className="caption text-ink-500 mt-1 flex items-center gap-1">
              <MapPin size={14} strokeWidth={1.75} className="flex-none" />
              {clinic.address} · {clinic.distanceMin} min away
            </p>
            <p className="caption text-ink-500 mt-1 flex items-center gap-1 tnum">
              <Clock size={14} strokeWidth={1.75} className="flex-none" />
              {clinic.hours}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {clinic.specialties.map((s) => (
            <span key={s} className="chip chip-sm bg-surface text-ink-600 font-medium">
              {SPECIALTY_LABELS[s]}
            </span>
          ))}
          {clinic.walkIn && (
            <span className="chip chip-sm bg-surface text-ink-600 font-medium">Walk-ins welcome</span>
          )}
        </div>
        {recommended && (
          <p className="caption text-indigo-900 bg-indigo-100 inline-flex items-center gap-1.5 h-7 px-3 rounded-full font-medium mt-4">Recommended by Sola</p>
        )}
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">About</h2>
        <p className="body text-ink-600 mt-2">{clinic.about}</p>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Prices</h2>
        <div className="mt-2">
          <PriceRow label="GP consultation" value={fmtPrice(clinic.price)} last={!clinic.specialistPrice} />
          {clinic.specialistPrice && <PriceRow label="Specialist consultation" value={fmtPrice(clinic.specialistPrice)} last />}
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Doctors</h2>
        <div className="flex flex-col mt-2">
          {clinic.doctors.map((d) => (
            <div key={d.name} className="flex items-center justify-between py-3 border-b border-line last:border-b-0">
              <span className="label">{d.name}</span>
              <span className="caption text-ink-500">{d.role}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Services</h2>
        <div className="grid sm:grid-cols-2 gap-3 mt-4">
          {clinic.services.map((s) => (
            <div key={s} className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none">
                <Check size={18} strokeWidth={1.75} />
              </span>
              <span className="body">{s}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Contact</h2>
        <a href="tel:+23410000000" className="flex items-center gap-3 mt-4 body text-indigo-700">
          <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center flex-none">
            <Phone size={18} strokeWidth={1.75} />
          </span>
          01 700 0000
        </a>
      </div>

      <div className="card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <p className="caption text-ink-500">GP consultation</p>
          <p className="h3 tnum mt-0.5">{fmtPrice(clinic.price)}</p>
          <p className="caption text-ink-600 tnum mt-1 flex items-center gap-1.5">
            <Clock size={14} strokeWidth={1.75} className="flex-none" />
            Next: {fmtDate(slot.date)}, {slot.time}
          </p>
        </div>
        <Link to={`/app/care/${clinic.id}/book`} className="btn btn-primary">
          Book appointment
        </Link>
      </div>

      <Disclaimer />
    </div>
  )
}

function PriceRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${last ? '' : 'border-b border-line'}`}>
      <span className="body">{label}</span>
      <span className="label tnum">{value}</span>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Clock, Stethoscope } from 'lucide-react'
import { useApp } from '../store'
import { clinicById } from '../data'
import { EmergencyBanner } from '../ui'
import { BookingStepper, BookingSummary } from '../booking'
import { DateStrip, DoctorAvatar, SlotGrid } from '../components'
import { addDays, cn, fmtDate, fmtPrice, hash, isoDate, slotToMin, SLOT_TIMES } from '../lib'

export function BookAppointment() {
  const { clinicId } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { appointments, setBooking, pushToast, updateAppointment } = useApp()
  const clinic = clinicById(clinicId ?? '')
  const rescheduleId = params.get('reschedule') ?? undefined
  const existing = rescheduleId ? appointments.find((a) => a.id === rescheduleId) : null

  const [date, setDate] = useState(existing?.date ?? isoDate(new Date()))
  const [time, setTime] = useState(existing?.time ?? (clinic?.id === 'lekki-family' ? '4:30 pm' : ''))
  const [doctor, setDoctor] = useState(existing?.doctor ?? clinic?.doctors[0]?.name ?? '')
  const [takenAlert, setTakenAlert] = useState(false)
  const [highlight, setHighlight] = useState<string[]>([])

  if (!clinic) return <Navigate to="/app/care" replace />

  const chosen = clinic.doctors.find((d) => d.name === doctor) ?? clinic.doctors[0]
  const price = chosen?.specialist && clinic.specialistPrice ? clinic.specialistPrice : clinic.price
  const demoTaken = params.get('state') === 'slot-taken'

  const nextThree = useMemo(() => {
    const rest = SLOT_TIMES.filter((t) => slotToMin(t) > slotToMin(time))
      .filter((t) => !appointments.some((a) => a.clinicId === clinic.id && a.date === date && a.time === t))
    return rest.slice(0, 3)
  }, [time, date, clinic.id, appointments])

  const dayCounts = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = addDays(new Date(), i)
        const iso = isoDate(d)
        if (d.getDay() === 0) return 0
        const seeded = appointments.filter((a) => a.clinicId === clinic.id && a.date === iso).length
        return Math.max(8 + (hash(iso) % 9) - seeded, 0)
      }),
    [appointments, clinic.id],
  )

  function goNext() {
    if (!time) return
    if (demoTaken) {
      setTakenAlert(true)
      setHighlight(nextThree)
      return
    }
    if (existing) {
      updateAppointment(existing.id, { date, time, doctor })
      pushToast('Visit moved')
      navigate('/app/appointments')
      return
    }
    setBooking({ clinicId: clinic!.id, doctor, date, time, price })
    navigate(`/app/care/${clinic!.id}/book/details`)
  }

  return (
    <div className="flex flex-col gap-5 w-full max-w-full pb-28 md:pb-0">
      <EmergencyBanner />
      <div className="flex items-center gap-2">
        <Link to={`/app/care/${clinic.id}`} className="icon-btn -ml-2" aria-label="Back to clinic">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </Link>
        <h1 className="h1">Book appointment</h1>
      </div>

      <BookingStepper step={1} />

      <div className="grid md:grid-cols-12 gap-5 md:gap-6 items-start">
        <div className="md:col-span-8 min-w-0 flex flex-col gap-5">
          <section className="card p-5 md:p-6">
            <h2 className="h3">Doctor</h2>
            <div className="flex flex-col gap-2 mt-4" role="radiogroup" aria-label="Choose a doctor">
              {clinic.doctors.map((d) => {
                const sel = doctor === d.name
                return (
                  <button
                    key={d.name}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => setDoctor(d.name)}
                    className={cn(
                      'flex items-center gap-3 p-4 rounded-card border-2 text-left transition-colors',
                      sel ? 'border-indigo-600 bg-indigo-50' : 'border-transparent bg-surface-soft hover:bg-indigo-50',
                    )}
                  >
                    <DoctorAvatar name={d.name} photo={d.photo} size={44} />
                    <span className="flex-1 min-w-0">
                      <span className="label block">{d.name}</span>
                      <span className="caption text-ink-500 block mt-0.5">{d.role}</span>
                    </span>
                    <span
                      className={cn('w-6 h-6 rounded-full border-2 grid place-items-center flex-none', sel ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-line bg-surface')}
                      aria-hidden
                    >
                      {sel && <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <h2 className="h3">Day</h2>
            <div className="mt-4">
              <DateStrip value={date} onChange={(iso) => { setDate(iso); setTime(''); setTakenAlert(false); setHighlight([]) }} counts={dayCounts} />
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <h2 className="h3">Time</h2>
            <p className="caption text-ink-500 tnum mt-1">{fmtDate(date)}</p>
            {takenAlert && (
              <div className="flex items-start gap-2 rounded-tile bg-danger-tint p-4 mt-3 anim-fade" role="alert">
                <AlertCircle size={18} strokeWidth={1.75} className="text-danger flex-none mt-0.5" />
                <p className="body text-danger-ink">That time was just taken. Here are the nearest options.</p>
              </div>
            )}
            <div className="mt-4">
              <SlotGrid clinicId={clinic.id} date={date} value={time} onChange={(t) => { setTime(t); setTakenAlert(false); setHighlight([]) }} highlight={highlight} />
            </div>
          </section>

          <section className="card p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-tile bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
              <Stethoscope size={20} strokeWidth={1.75} />
            </span>
            <div className="flex-1">
              <p className="label">In person visit</p>
              <p className="caption text-ink-500 mt-0.5">{clinic.area}</p>
            </div>
            <span className="chip bg-surface text-ink-600 font-medium cursor-default">
              <Clock size={14} strokeWidth={1.75} />
              Fixed
            </span>
          </section>
        </div>

        <div className="md:col-span-4 min-w-0 hidden md:block">
          <div className="md:sticky md:top-24 flex flex-col gap-3">
            <BookingSummary clinicId={clinic.id} doctor={doctor} date={date} time={time || 'Pick a time'} price={price}>
              <button type="button" className="btn btn-primary w-full mt-4" disabled={!time} onClick={goNext}>
                Continue
              </button>
              <button type="button" className="btn btn-secondary w-full mt-2" onClick={() => navigate(`/app/care/${clinic.id}`)}>
                Go back
              </button>
            </BookingSummary>
          </div>
        </div>
      </div>

      {/* Mobile bottom bar with price and Continue */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-30 bg-surface rounded-card shadow-e2 p-4 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="label tnum">{fmtPrice(price)}</p>
          <p className="caption text-ink-500 tnum truncate">{time ? `${fmtDate(date)}, ${time}` : 'Pick a time'}</p>
        </div>
        <button type="button" className="btn btn-secondary flex-none" onClick={() => navigate(`/app/care/${clinic.id}`)}>
          Back
        </button>
        <button type="button" className="btn btn-primary flex-none" disabled={!time} onClick={goNext}>
          Continue
        </button>
      </div>
    </div>
  )
}

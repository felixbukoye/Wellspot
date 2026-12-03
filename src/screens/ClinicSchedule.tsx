import { useMemo, useState } from 'react'
import { useApp } from '../store'
import { StatusBadge } from '../ui'
import { DateStrip } from '../components'
import { cn, hash, isoDate, slotToMin } from '../lib'
import type { ClinicVisit } from '../data'

const POOL = [
  { patient: 'Ngozi Okafor', type: 'General consultation' },
  { patient: 'Sadiq Bello', type: 'Lab tests' },
  { patient: 'Funmi Adewale', type: 'Antenatal check' },
  { patient: 'Kelechi Nnamdi', type: 'Wound dressing' },
  { patient: 'Bisi Adeoye', type: 'Blood pressure follow up' },
  { patient: 'Dayo Fakorede', type: 'Vaccination' },
]
const TIMES = ['9:00 am', '9:45 am', '10:30 am', '11:15 am', '12:00 pm', '1:30 pm', '2:15 pm', '3:00 pm', '3:45 pm', '4:30 pm']

export function ClinicSchedule() {
  const { clinicSchedule } = useApp()
  const [date, setDate] = useState(isoDate(new Date()))
  const todayIso = isoDate(new Date())

  const visits: ClinicVisit[] = useMemo(() => {
    if (date === todayIso) return clinicSchedule
    const count = (hash(date) % 4) + 2
    return Array.from({ length: count }, (_, i) => {
      const p = POOL[hash(date + i) % POOL.length]
      return { id: `${date}-${i}`, patient: p.patient, time: TIMES[hash(date + p.patient) % TIMES.length], type: p.type, status: 'booked' as const }
    }).sort((a, b) => slotToMin(a.time) - slotToMin(b.time))
  }, [date, todayIso, clinicSchedule])

  const morning = visits.filter((v) => slotToMin(v.time) < 720)
  const afternoon = visits.filter((v) => slotToMin(v.time) >= 720)

  return (
    <div className="flex flex-col gap-5">
      <h1 className="h1">Schedule</h1>
      <DateStrip value={date} onChange={setDate} />

      {visits.length === 0 ? (
        <div className="card p-6">
          <p className="body text-ink-600">No visits booked for this day.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {morning.length > 0 && <Group title="Morning" visits={morning} />}
          {afternoon.length > 0 && <Group title="Afternoon" visits={afternoon} />}
        </div>
      )}
    </div>
  )
}

function Group({ title, visits }: { title: string; visits: ClinicVisit[] }) {
  const { updateClinicVisit, pushToast } = useApp()
  return (
    <div className="card p-5 md:p-6">
      <h2 className="h3">{title}</h2>
      <div className="mt-2">
        {visits.map((v) => (
          <div key={v.id} className="row-hover flex items-center gap-3 py-3 border-b border-line last:border-b-0 md:h-14">
            <span className="label tnum w-20 flex-none">{v.time}</span>
            <div className="flex-1 min-w-0">
              <p className="label truncate">{v.patient}</p>
              <p className="caption text-ink-500 truncate">{v.type}</p>
            </div>
            <StatusBadge status={v.status} />
            {v.status === 'booked' && (
              <button
                type="button"
                className={cn('btn btn-compact btn-secondary')}
                onClick={() => {
                  updateClinicVisit(v.id, { status: 'checked_in' })
                  pushToast('Checked in')
                }}
              >
                Check in
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

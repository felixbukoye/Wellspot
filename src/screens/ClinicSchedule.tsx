import { useMemo, useState } from 'react'
import { useApp } from '../store'
import { StatusBadge, UrgencyBadge } from '../ui'
import { DateStrip, DataTable } from '../components'
import { CLINIC_TODAY, type ClinicRow } from '../data'
import { hash, isoDate, slotToMin } from '../lib'

const POOL = [
  { patient: 'Bode Olatunji', reason: 'Follow-up' },
  { patient: 'Ngozi Eze', reason: 'Malaria test' },
  { patient: 'Fatima Bello', reason: 'Vaccination' },
  { patient: 'Tobi Adeyemi', reason: 'Skin rash' },
  { patient: 'Dayo Fakorede', reason: 'Blood pressure check' },
  { patient: 'Lara Adeleke', reason: 'Sore throat' },
]
const TIMES = ['9:00 am', '9:45 am', '10:30 am', '11:15 am', '12:00 pm', '1:30 pm', '2:15 pm', '3:00 pm', '3:45 pm', '4:30 pm']

export function ClinicSchedule() {
  const { rowStatus } = useApp()
  const [date, setDate] = useState(isoDate(new Date()))
  const todayIso = isoDate(new Date())

  const visits: ClinicRow[] = useMemo(() => {
    if (date === todayIso) return CLINIC_TODAY.map((r) => ({ ...r, status: rowStatus[r.id] ?? r.status }))
    const count = (hash(date) % 4) + 2
    return Array.from({ length: count }, (_, i) => {
      const p = POOL[hash(date + i) % POOL.length]
      return { id: `${date}-${i}`, patient: p.patient, time: TIMES[hash(date + p.patient) % TIMES.length], reason: p.reason, status: 'booked' as const }
    }).sort((a, b) => slotToMin(a.time) - slotToMin(b.time))
  }, [date, todayIso, rowStatus])

  return (
    <div className="flex flex-col gap-5">
      <h1 className="h1">Schedule</h1>
      <DateStrip value={date} onChange={setDate} />

      {visits.length === 0 ? (
        <div className="card p-6">
          <p className="body text-ink-600">No visits booked for this day.</p>
        </div>
      ) : (
        <div className="card p-5 md:p-6">
          <DataTable
            headers={['Time', 'Patient', 'Reason', 'Status']}
            gridCols="88px 1fr 1.4fr 150px"
            rows={visits.map((r) => ({
              id: r.id,
              cells: [
                <span className="label tnum">{r.time}</span>,
                <span className="label truncate">{r.patient}</span>,
                <span className="caption text-ink-600 truncate block">{r.reason}</span>,
                r.level ? <UrgencyBadge level={r.level} /> : <StatusBadge status={r.status} />,
              ],
            }))}
          />
        </div>
      )}
    </div>
  )
}

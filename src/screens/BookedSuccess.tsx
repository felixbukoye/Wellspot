import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useApp } from '../store'
import { clinicById } from '../data'
import { Object3D } from '../ui'
import { ReminderModal } from '../components'
import { fmtDate, fmtPrice } from '../lib'

export function BookedSuccess() {
  const { apptId } = useParams()
  const { appointments } = useApp()
  const [remOpen, setRemOpen] = useState(false)
  const appt = appointments.find((a) => a.id === apptId)
  if (!appt) return <Navigate to="/app/appointments" replace />
  const clinic = clinicById(appt.clinicId)

  return (
    <div className="flex flex-col items-center text-center pt-2 md:pt-6">
      <Object3D name="heart" size={150} />
      <h1 className="h1 mt-4">Visit booked.</h1>
      <p className="body text-ink-600 mt-1 tnum">
        {clinic?.name} · {fmtDate(appt.date)}, {appt.time}
      </p>

      <div className="card w-full mt-6 p-5 md:p-6 text-left">
        <Row label="Clinic" value={clinic?.name ?? ''} />
        <Row label="Doctor" value={appt.doctor} />
        <Row label="Day" value={fmtDate(appt.date)} />
        <Row label="Time" value={appt.time} />
        <Row label="Reason" value={appt.reason} />
        <Row label="Price" value={fmtPrice(appt.price)} last />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
        <Link to="/app/appointments" className="btn btn-primary flex-1">
          View appointments
        </Link>
        <button type="button" className="btn btn-secondary flex-1" onClick={() => setRemOpen(true)}>
          Add reminder
        </button>
      </div>
      <Link to="/app" className="btn btn-ghost mt-2">
        Back to home
      </Link>

      <ReminderModal open={remOpen} onClose={() => setRemOpen(false)} initialTitle={`${clinic?.name ?? 'Visit'}, ${fmtDate(appt.date)} ${appt.time}`} />
    </div>
  )
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${last ? '' : 'border-b border-line'}`}>
      <span className="caption text-ink-500">{label}</span>
      <span className="label text-right tnum">{value}</span>
    </div>
  )
}

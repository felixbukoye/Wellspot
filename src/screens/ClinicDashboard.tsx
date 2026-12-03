import { CalendarDays, UserRound, X } from 'lucide-react'
import { useApp } from '../store'
import { StatusBadge, todayLong } from '../ui'
import { cn } from '../lib'
import type { ClinicVisit } from '../data'

export function ClinicDashboard() {
  const { clinicSchedule, clinicRequests, updateClinicVisit, acceptRequest, declineRequest, pushToast } = useApp()
  const waiting = clinicSchedule.filter((v) => v.status === 'checked_in').length
  const completed = clinicSchedule.filter((v) => v.status === 'completed').length

  function setStatus(v: ClinicVisit, status: ClinicVisit['status'], toast: string) {
    updateClinicVisit(v.id, { status })
    pushToast(toast)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="h1">Today</h1>
        <p className="caption text-ink-500 mt-1">{todayLong()}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card p-4 md:p-6">
          <p className="caption text-ink-500">Visits</p>
          <p className="h2 tnum mt-1">{clinicSchedule.length}</p>
        </div>
        <div className="card p-4 md:p-6">
          <p className="caption text-ink-500">Waiting</p>
          <p className="h2 tnum mt-1">{waiting}</p>
        </div>
        <div className="card p-4 md:p-6">
          <p className="caption text-ink-500">Completed</p>
          <p className="h2 tnum mt-1">{completed}</p>
        </div>
      </div>

      {clinicRequests.length > 0 && (
        <div className="card p-5 md:p-6">
          <h2 className="h3">Requests</h2>
          <div className="mt-3 flex flex-col">
            {clinicRequests.map((r) => (
              <div key={r.id} className="flex items-center gap-3 py-3 border-b border-line last:border-b-0">
                <div className="flex-1 min-w-0">
                  <p className="label truncate">{r.patient}</p>
                  <p className="caption text-ink-500 tnum mt-0.5">
                    {r.type} · {r.time}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-compact btn-secondary"
                  onClick={() => {
                    acceptRequest(r.id)
                    pushToast('Request accepted')
                  }}
                >
                  Accept
                </button>
                <button type="button" className="icon-btn" aria-label={`Decline ${r.patient}`} onClick={() => declineRequest(r.id)}>
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card p-5 md:p-6">
        <h2 className="h3">Schedule</h2>
        <div className="mt-2">
          <div className="hidden md:grid grid-cols-[88px_1fr_140px_120px] gap-3 py-2 caption text-ink-500 border-b border-line">
            <span>Time</span>
            <span>Patient</span>
            <span>Type</span>
            <span>Status</span>
          </div>
          {clinicSchedule.map((v) => (
            <div key={v.id} className="row-hover grid md:grid-cols-[88px_1fr_140px_120px] gap-2 md:gap-3 py-3 border-b border-line last:border-b-0 items-center md:h-14">
              <span className="label tnum">{v.time}</span>
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-indigo-100 grid place-items-center text-indigo-900 caption font-semibold flex-none md:hidden">
                  {v.patient
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')}
                </span>
                <span className="label truncate">{v.patient}</span>
              </div>
              <span className="caption text-ink-600 truncate hidden md:block">{v.type}</span>
              <div className="flex items-center justify-between gap-2 md:justify-end">
                <StatusBadge status={v.status} />
                {v.status === 'booked' && (
                  <button type="button" className="btn btn-compact btn-secondary" onClick={() => setStatus(v, 'checked_in', 'Checked in')}>
                    Check in
                  </button>
                )}
                {v.status === 'checked_in' && (
                  <button type="button" className="btn btn-compact btn-primary" onClick={() => setStatus(v, 'completed', 'Visit completed')}>
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="caption text-ink-500 flex items-center gap-2">
        <CalendarDays size={14} strokeWidth={1.75} />
        Open until 6:00 pm · <UserRound size={14} strokeWidth={1.75} /> 3 doctors on duty
      </p>
    </div>
  )
}

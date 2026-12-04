import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { useApp } from '../store'
import { ReminderModal } from '../components'
import { EmptyState, Modal, Switch } from '../ui'
import { cn } from '../lib'

export function Reminders() {
  const { reminders, toggleReminder, deleteReminder, pushToast } = useApp()
  const [addOpen, setAddOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link to="/app" className="icon-btn -ml-2" aria-label="Back to home">
            <ArrowLeft size={20} strokeWidth={1.75} />
          </Link>
          <h1 className="h1">Reminders</h1>
        </div>
        <button type="button" className="btn btn-compact btn-primary" onClick={() => setAddOpen(true)}>
          Add reminder
        </button>
      </div>

      {reminders.length === 0 ? (
        <div className="card">
          <EmptyState
            object="heart"
            title="No reminders yet."
            body="Set a reminder for medicine, water or a visit."
            action={
              <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
                Set a reminder
              </button>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {reminders.map((r) => (
            <div key={r.id} className="card p-4 md:p-5 flex items-center gap-4">
              <span className={cn('w-11 h-11 rounded-full grid place-items-center flex-none', r.on ? 'bg-indigo-50 text-indigo-600' : 'bg-surface text-ink-500')}>
                <span className="h-2 w-2 rounded-full bg-current" aria-hidden />
              </span>
              <div className="flex-1 min-w-0">
                <p className="label truncate">{r.title}</p>
                <p className="caption text-ink-500 tnum mt-0.5">
                  {r.repeat} · {r.time}
                </p>
              </div>
              <Switch on={r.on} onChange={() => toggleReminder(r.id)} label={`${r.on ? 'Turn off' : 'Turn on'} ${r.title}`} />
              <button type="button" className="icon-btn" onClick={() => setDeleteTarget(r.id)} aria-label={`Delete ${r.title}`}>
                <Trash2 size={18} strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}

      <ReminderModal open={addOpen} onClose={() => setAddOpen(false)} />

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete this reminder?">
        <p className="body text-ink-600">{reminders.find((r) => r.id === deleteTarget)?.title}</p>
        <div className="flex gap-3 mt-6">
          <button
            type="button"
            className="btn btn-destructive flex-1"
            onClick={() => {
              if (deleteTarget) deleteReminder(deleteTarget)
              pushToast('Reminder deleted')
              setDeleteTarget(null)
            }}
          >
            Delete
          </button>
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setDeleteTarget(null)}>
            Keep it
          </button>
        </div>
      </Modal>
    </div>
  )
}

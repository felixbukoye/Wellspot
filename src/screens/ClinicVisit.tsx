import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, FileText } from 'lucide-react'
import { useApp } from '../store'
import { CLINIC_TODAY, KEMI_VISIT_ID } from '../data'
import { Button, StatusBadge, UrgencyBadge } from '../ui'
import type { Level } from '../data'

const RED_FLAG_ANSWERS = ['No chest pain', 'No trouble breathing', 'No confusion']

const QUESTIONS: Record<Level, string[]> = {
  emergency: ['Ask what happened just before the symptoms started', 'Ask about medicines taken in the last 24 hours', 'Ask about allergies and past hospital admissions'],
  urgent: ['Ask when the fever started and how it has moved', 'Ask what medicines have been tried so far', 'Ask about rash, stiff neck or confusion'],
  soon: ['Ask what makes the symptom better or worse', 'Ask about night sweats or weight loss', 'Ask about contact with anyone who was ill'],
  self: ['Ask what has eased it the most so far', 'Ask about sleep, eating and fluid intake', 'Ask what made you come in today'],
}

function durationFrom(complaint: string) {
  const m = complaint.match(/for (\d+) (day|week)s?/i)
  return m ? `${m[1]} ${m[2]}${Number(m[1]) === 1 ? '' : 's'}` : null
}

function severityFrom(answers: string[]) {
  return answers.find((a) => /of 10/i.test(a)) ?? null
}

export function ClinicVisit() {
  const { visitId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { approvedSummary, rowStatus, setRowStatus, pushToast, visitNotes, setVisitNote } = useApp()
  const [notes, setNotes] = useState(visitNotes[visitId ?? ''] ?? '')

  const row = CLINIC_TODAY.find((r) => r.id === visitId)
  if (!row) return <Navigate to="/clinic" replace />
  const status = rowStatus[row.id] ?? row.status
  const forcedNone = searchParams.get('state') === 'no-summary'
  const summary = row.id === KEMI_VISIT_ID && !forcedNone ? approvedSummary : null

  function setStatus(next: 'checked_in' | 'completed' | 'no_show') {
    setRowStatus(row!.id, next)
    if (next === 'checked_in') pushToast('Checked in')
    if (next === 'completed') pushToast('Visit completed')
    if (next === 'no_show') pushToast('Marked as no show')
  }

  function saveNotes() {
    setVisitNote(row!.id, notes.trim())
    pushToast('Notes saved')
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <button type="button" className="icon-btn flex-none" aria-label="Back to Today" onClick={() => navigate('/clinic')}>
            <ArrowLeft size={20} strokeWidth={1.75} />
          </button>
          <span className="w-12 h-12 rounded-full bg-indigo-100 grid place-items-center label font-semibold text-indigo-900 flex-none" aria-hidden>
            {row.patient
              .split(' ')
              .map((w) => w[0])
              .join('')}
          </span>
          <div className="min-w-0">
            <h1 className="h1 truncate">{row.patient}</h1>
            <p className="caption text-ink-500 mt-0.5 tnum">{`${row.age} years · ${row.sex} · ${row.phone}`}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      <p className="body text-ink-600 flex items-center gap-2">
        <FileText size={18} strokeWidth={1.75} className="text-indigo-600 flex-none" aria-hidden />
        Today, {row.time} · {row.doctor ?? 'Dr Amaka Eze'} · Reason: {row.reason}
      </p>

      <div className="grid grid-cols-12 gap-5 items-start">
        <div className="col-span-8 flex flex-col gap-5">
          {summary ? (
            <section className="card p-6">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="h3 mr-auto">Triage summary</h2>
                <UrgencyBadge level={summary.level} />
              </div>

              <div className="mt-4">
                <Row label="Symptoms" value={summary.complaint} />
                {durationFrom(summary.complaint) && <Row label="Duration" value={durationFrom(summary.complaint) as string} />}
                {severityFrom(summary.answers) && <Row label="Severity" value={severityFrom(summary.answers) as string} />}
              </div>

              <h3 className="label mt-5">Red-flag answers</h3>
              <ul className="flex flex-col gap-2 mt-2">
                {RED_FLAG_ANSWERS.map((a) => (
                  <li key={a} className="body text-ink-600 flex items-center gap-2">
                    <Check size={16} strokeWidth={2} style={{ color: '#12A150' }} className="flex-none" aria-hidden />
                    {a}
                  </li>
                ))}
              </ul>

              <p className="caption text-ink-600 flex items-center gap-2 mt-5">
                <Check size={16} strokeWidth={2} style={{ color: '#12A150' }} className="flex-none" aria-hidden />
                Approved by the patient before sharing
              </p>
            </section>
          ) : (
            <section className="card p-6">
              <p className="body text-ink-600">The patient did not share a summary.</p>
            </section>
          )}

          <section className="card p-6">
            <h2 className="h3">Suggested questions</h2>
            <ol className="flex flex-col gap-3 mt-3 list-none">
              {(summary ? QUESTIONS[summary.level] ?? QUESTIONS.urgent : QUESTIONS[row.level ?? 'urgent']).map((q, i) => (
                <li key={q} className="body text-ink-600 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-900 caption font-semibold grid place-items-center flex-none" aria-hidden>
                    {i + 1}
                  </span>
                  {q}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="col-span-4 flex flex-col gap-5">
          <section className="card p-6">
            <h2 className="h3">Status actions</h2>
            <div className="flex flex-col gap-3 mt-4">
              <Button variant="secondary" full disabled={status === 'checked_in'} onClick={() => setStatus('checked_in')}>
                Check in
              </Button>
              <Button variant="primary" full disabled={status === 'completed'} onClick={() => setStatus('completed')}>
                Complete
              </Button>
              <Button variant="destructive" full disabled={status === 'no_show'} onClick={() => setStatus('no_show')}>
                No-show
              </Button>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="h3">Visit notes</h2>
            <textarea
              className="input mt-4"
              style={{ height: 140 }}
              aria-label="Visit notes"
              placeholder="What was found and what was advised"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button variant="secondary" className="mt-4" onClick={saveNotes}>
              Save
            </Button>
          </section>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-3 border-b border-line last:border-b-0">
      <span className="caption text-ink-500 pt-0.5 flex-none">{label}</span>
      <span className="label text-right tnum">{value}</span>
    </div>
  )
}

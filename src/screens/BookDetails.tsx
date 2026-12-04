import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, Sparkles, Trash2, UploadCloud } from 'lucide-react'
import { useApp } from '../store'
import { clinicById } from '../data'
import { Button, Disclaimer, EmergencyBanner, SidePanel, Switch } from '../ui'
import { BookingStepper, BookingSummary } from '../booking'

export function BookDetails() {
  const { clinicId } = useParams()
  const navigate = useNavigate()
  const { booking, triage, pushToast, finalizeBooking, prefs } = useApp()
  const clinic = clinicById(clinicId ?? '')

  const [reason, setReason] = useState(triage?.complaint ?? '')
  const [notes, setNotes] = useState('')
  const [share, setShare] = useState(Boolean(prefs.shareSummaries && triage && triage.level !== 'unsure'))
  const [previewOpen, setPreviewOpen] = useState(false)
  const [summaryText, setSummaryText] = useState(triage?.complaint ?? '')
  const [docs, setDocs] = useState<string[]>([])
  const [pay, setPay] = useState<'now' | 'clinic'>('now')

  if (!clinic) return <Navigate to="/app/care" replace />
  if (!booking || booking.clinicId !== clinic.id) return <Navigate to={`/app/care/${clinic.id}/book`} replace />

  const price = booking.price

  function approveSummary() {
    setSummaryText(summaryText)
    pushToast('Summary approved')
    setPreviewOpen(false)
  }

  function confirmNow() {
    const id = finalizeBooking({
      payment: 'at_clinic',
      notes: notes.trim() || undefined,
      docs: docs.length ? docs : undefined,
      shared: share,
      reason: (summaryText || reason).trim() || undefined,
    })
    navigate(`/app/booked/${id}`)
  }

  function continueToPayment() {
    navigate(`/app/care/${clinic!.id}/book/payment`, {
      state: { reason: (summaryText || reason).trim(), notes: notes.trim(), docs, share },
    })
  }

  return (
    <div className="flex flex-col gap-5 w-full max-w-full pb-28 md:pb-0">
      <EmergencyBanner />
      <div className="flex items-center gap-2">
        <Link to={`/app/care/${clinic.id}/book`} className="icon-btn -ml-2" aria-label="Back to time">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </Link>
        <h1 className="h1">Book appointment</h1>
      </div>

      <BookingStepper step={2} />

      <div className="grid md:grid-cols-12 gap-5 md:gap-6 items-start">
        <div className="md:col-span-8 min-w-0 flex flex-col gap-5">
          <section className="card p-5 md:p-6">
            <h2 className="h3">Reason for visit</h2>
            <textarea className="input mt-4" style={{ height: 120 }} aria-label="Reason for visit" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What brings you in" />
            <div className="mt-3">
              <label className="label block mb-2" htmlFor="bd-notes">
                Notes
              </label>
              <textarea id="bd-notes" className="input" style={{ height: 96 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything the doctor should know" />
              <p className="caption text-ink-500 mt-2">Optional</p>
            </div>
          </section>

          {triage && triage.level !== 'unsure' && (
            <section className="card p-5 md:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-tile bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
                    <Sparkles size={20} strokeWidth={1.75} />
                  </span>
                  <div>
                    <p className="label">Share my triage summary with the clinic</p>
                    <p className="caption text-ink-500 mt-0.5">You approve the summary before it is sent.</p>
                  </div>
                </div>
                <Switch on={share} onChange={() => setShare((v) => !v)} label="Share my triage summary with the clinic" />
              </div>
              {share && (
                <button type="button" className="btn btn-ghost mt-3" onClick={() => setPreviewOpen(true)}>
                  Preview summary
                </button>
              )}
            </section>
          )}

          <section className="card p-5 md:p-6">
            <h2 className="h3">Add documents</h2>
            <label className="mt-4 flex flex-col items-center gap-2 py-8 rounded-tile border-2 border-dashed border-indigo-200 bg-indigo-50 cursor-pointer hover:bg-indigo-100 transition-colors">
              <UploadCloud size={24} strokeWidth={1.75} className="text-indigo-600" aria-hidden />
              <span className="label text-indigo-700">Add documents</span>
              <span className="caption text-ink-500">Test results or referrals</span>
              <input
                type="file"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) {
                    setDocs((d) => (d.includes(f.name) ? d : [...d, f.name]))
                    pushToast('Document added')
                  }
                  e.target.value = ''
                }}
              />
            </label>
            {docs.length > 0 && (
              <div className="flex flex-col gap-2 mt-4">
                {docs.map((d) => (
                  <div key={d} className="flex items-center gap-2 sm:gap-3 bg-surface-soft rounded-tile p-3 min-w-0 max-w-full">
                    <FileText size={18} strokeWidth={1.75} className="text-indigo-600 flex-none" aria-hidden />
                    <span className="body flex-1 min-w-0 truncate" title={d}>
                      {d}
                    </span>
                    <button type="button" className="icon-btn flex-none shrink-0" aria-label={`Remove ${d}`} onClick={() => setDocs((list) => list.filter((x) => x !== d))}>
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card p-5 md:p-6">
            <h2 className="h3">Payment</h2>
            <div role="group" aria-label="Payment choice" className="inline-flex bg-surface-soft rounded-full p-1 mt-4">
              {(
                [
                  { id: 'now', label: 'Pay now' },
                  { id: 'clinic', label: 'Pay at clinic' },
                ] as const
              ).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setPay(o.id)}
                  aria-pressed={pay === o.id}
                  className={`h-10 px-5 rounded-full caption font-medium transition-colors ${pay === o.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600'}`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="md:col-span-4 min-w-0 hidden md:block">
          <div className="md:sticky md:top-24">
            <BookingSummary clinicId={clinic.id} doctor={booking.doctor} date={booking.date} time={booking.time} price={price} reason={reason.trim() || undefined}>
              <Button variant="primary" full className="mt-4" onClick={pay === 'now' ? continueToPayment : confirmNow}>
                {pay === 'now' ? 'Continue to payment' : 'Confirm booking'}
              </Button>
              <Button variant="secondary" full className="mt-2" onClick={() => navigate(`/app/care/${clinic.id}/book`)}>
                Go back
              </Button>
            </BookingSummary>
          </div>
        </div>
      </div>

      {/* Mobile bottom action bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-30 bg-surface rounded-card shadow-e2 p-4 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="label tnum">₦{price.toLocaleString('en-NG')}</p>
          <p className="caption text-ink-500 truncate">{pay === 'now' ? 'Pay now' : 'Pay at clinic'}</p>
        </div>
        <Button variant="secondary" className="flex-none" onClick={() => navigate(`/app/care/${clinic.id}/book`)}>
          Back
        </Button>
        <Button variant="primary" className="flex-none" onClick={pay === 'now' ? continueToPayment : confirmNow}>
          {pay === 'now' ? 'Continue' : 'Confirm booking'}
        </Button>
      </div>

      <Disclaimer />

      <SidePanel open={previewOpen} onClose={() => setPreviewOpen(false)} title="Your triage summary">
        <div className="flex flex-col gap-4 pt-1">
          <div>
            <label className="label block mb-2" htmlFor="bd-summary">
              Summary text
            </label>
            <textarea id="bd-summary" className="input" style={{ height: 110 }} value={summaryText} onChange={(e) => setSummaryText(e.target.value)} />
            <p className="caption text-ink-500 mt-2">The clinic sees this with your visit.</p>
          </div>
          {triage && (
            <div className="card p-4">
              <p className="caption text-ink-500">Care level</p>
              <p className="label mt-1">{triage.headline}</p>
            </div>
          )}
          <Button variant="primary" full onClick={approveSummary}>
            Approve
          </Button>
        </div>
      </SidePanel>
    </div>
  )
}

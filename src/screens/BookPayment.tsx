import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Check, Copy, LoaderCircle } from 'lucide-react'
import { useApp } from '../store'
import { clinicById } from '../data'
import { Button, Disclaimer, EmergencyBanner, Input } from '../ui'
import { BookingStepper, BookingSummary } from '../booking'
import { cn } from '../lib'

type Method = 'card' | 'bank' | 'hmo'
type Stage = 'form' | 'processing' | 'failed' | 'pending'

const BANK_ACCOUNT = { bank: 'GTBank', account: '0123456789', name: 'Lekki Family Clinic Ltd' }

export function BookPayment() {
  const { clinicId } = useParams()
  const navigate = useNavigate()
  const locationState = (useLocation().state as DetailsState | null) ?? null
  const { booking, finalizeBooking } = useApp()
  const clinic = clinicById(clinicId ?? '')

  const [method, setMethod] = useState<Method>('card')
  const [stage, setStage] = useState<Stage>('form')
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [details, setDetails] = useState<DetailsState>(locationState ?? {})

  if (!clinic) return <Navigate to="/app/care" replace />
  if (!booking || booking.clinicId !== clinic.id) return <Navigate to={`/app/care/${clinic.id}/book`} replace />

  const cardValid = number.replace(/\s/g, '').length >= 16 && /^\d{2}\/\d{2}$/.test(expiry) && cvv.length >= 3
  const canPay = method === 'card' ? cardValid : true

  function metaFor(payment: 'paid' | 'at_clinic' | 'pending') {
    return {
      payment,
      notes: details.notes || undefined,
      docs: details.docs?.length ? details.docs : undefined,
      shared: details.share,
      reason: details.reason || undefined,
    }
  }

  function pay() {
    if (!canPay) return
    if (method === 'bank') {
      setStage('pending')
      return
    }
    setStage('processing')
    window.setTimeout(() => {
      if (method === 'card' && number.replace(/\s/g, '').endsWith('0002')) {
        setStage('failed')
        return
      }
      const id = finalizeBooking(metaFor('paid'))
      navigate(`/app/booked/${id}`)
    }, 1500)
  }

  function checkAgain() {
    setStage('processing')
    window.setTimeout(() => {
      const id = finalizeBooking(metaFor('pending'))
      navigate(`/app/booked/${id}`)
    }, 1500)
  }

  function payAtClinicInstead() {
    const id = finalizeBooking(metaFor('at_clinic'))
    navigate(`/app/booked/${id}`)
  }

  return (
    <div className="flex flex-col gap-5">
      <EmergencyBanner />
      <div className="flex items-center gap-2">
        <Link to={`/app/care/${clinic.id}/book/details`} className="icon-btn -ml-2" aria-label="Back to details">
          <ArrowLeft size={20} strokeWidth={1.75} />
        </Link>
        <h1 className="h1">Payment</h1>
      </div>

      <BookingStepper step={3} />

      {stage === 'pending' ? (
        <div className="card p-5 md:p-6 max-w-[560px]">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none" aria-hidden>
              <Copy size={18} strokeWidth={1.75} />
            </span>
            <h2 className="h3">Transfer to this account</h2>
          </div>
          <div className="mt-4">
            <Row label="Bank" value={BANK_ACCOUNT.bank} />
            <Row label="Account number" value={BANK_ACCOUNT.account} copy />
            <Row label="Account name" value={BANK_ACCOUNT.name} />
            <Row label="Amount" value={`₦${booking.price.toLocaleString('en-NG')}`} last />
          </div>
          <p className="body text-ink-600 mt-4">Waiting for your transfer.</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <Button variant="secondary" onClick={checkAgain}>
              Check again
            </Button>
            <Button variant="ghost" onClick={payAtClinicInstead}>
              Pay at clinic instead
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-5 md:gap-6 items-start">
          <div className="md:col-span-8 flex flex-col gap-5">
            <section className="card p-5 md:p-6 max-w-[560px]">
              <h2 className="h3">Order summary</h2>
              <div className="mt-2">
                <Row label="Consultation" value={`₦${booking.price.toLocaleString('en-NG')}`} />
                <Row label="Total" value={`₦${booking.price.toLocaleString('en-NG')}`} last />
              </div>
            </section>

            <section className="card p-5 md:p-6 max-w-[560px]">
              <h2 className="h3">Payment method</h2>
              <div className="flex flex-col gap-2 mt-4" role="radiogroup" aria-label="Payment method">
                {(
                  [
                    { id: 'card', label: 'Card', caption: 'Pay with your debit card' },
                    { id: 'bank', label: 'Bank transfer', caption: 'Get account details to transfer' },
                    { id: 'hmo', label: 'HMO', caption: 'Covered by your health plan' },
                  ] as const
                ).map((m) => {
                  const sel = method === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      disabled={stage === 'processing'}
                      onClick={() => setMethod(m.id)}
                      className={cn(
                        'flex items-center gap-3 p-4 rounded-card border-2 text-left transition-colors disabled:opacity-60',
                        sel ? 'border-indigo-600 bg-indigo-50' : 'border-transparent bg-surface-soft hover:bg-indigo-50',
                      )}
                    >
                      <span className="flex-1 min-w-0">
                        <span className="label block">{m.label}</span>
                        <span className="caption text-ink-500 block mt-0.5">{m.caption}</span>
                      </span>
                      <span
                        className={cn('w-6 h-6 rounded-full border-2 grid place-items-center flex-none', sel ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-line bg-surface')}
                        aria-hidden
                      >
                        {sel && <Check size={12} strokeWidth={2.5} />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {method === 'card' && stage !== 'failed' && (
                <div className="flex flex-col gap-4 mt-5">
                  <Input
                    label="Card number"
                    id="pay-number"
                    inputMode="numeric"
                    className="tnum"
                    value={number}
                    disabled={stage === 'processing'}
                    onChange={(e) => setNumber(formatCard(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Expiry"
                      id="pay-expiry"
                      inputMode="numeric"
                      className="tnum"
                      value={expiry}
                      disabled={stage === 'processing'}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      placeholder="MM/YY"
                    />
                    <Input
                      label="CVV"
                      id="pay-cvv"
                      inputMode="numeric"
                      className="tnum"
                      value={cvv}
                      disabled={stage === 'processing'}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                    />
                  </div>
                </div>
              )}

              {stage === 'failed' && (
                <div className="rounded-tile bg-danger-tint p-5 mt-5 anim-fade" role="alert">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={18} strokeWidth={1.75} className="text-danger flex-none" />
                    <p className="label text-danger-ink">Payment failed</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <Button variant="secondary" onClick={pay}>
                      Try again
                    </Button>
                    <Button variant="secondary" onClick={() => setStage('form')}>
                      Change method
                    </Button>
                    <Button variant="ghost" onClick={payAtClinicInstead}>
                      Pay at clinic
                    </Button>
                  </div>
                </div>
              )}

              {stage !== 'failed' && (
                <>
                  <Button variant="primary" full className="mt-5" disabled={!canPay || stage === 'processing'} onClick={pay}>
                    {stage === 'processing' ? (
                      <>
                        <LoaderCircle size={18} strokeWidth={1.75} className="animate-spin" aria-hidden />
                        Processing
                      </>
                    ) : (
                      `Pay ₦${booking.price.toLocaleString('en-NG')}`
                    )}
                  </Button>
                  <Button variant="secondary" full className="mt-2" onClick={() => navigate(`/app/care/${clinic.id}/book/details`)}>
                    Go back
                  </Button>
                </>
              )}
            </section>
          </div>

          <div className="md:col-span-4 hidden md:block">
            <div className="md:sticky md:top-24">
              <BookingSummary clinicId={clinic.id} doctor={booking.doctor} date={booking.date} time={booking.time} price={booking.price} reason={details.reason} />
            </div>
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  )
}

function Row({ label, value, last, copy }: { label: string; value: string; last?: boolean; copy?: boolean }) {
  const { pushToast } = useApp()
  return (
    <div className={cn('flex items-center justify-between gap-3 py-2.5', !last && 'border-b border-line')}>
      <span className="caption text-ink-500">{label}</span>
      <span className="label tnum flex items-center gap-2">
        {value}
        {copy && (
          <button
            type="button"
            className="icon-btn w-8 h-8"
            aria-label="Copy account number"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(value)
                pushToast('Copied')
              } catch {
                pushToast('Copy unavailable')
              }
            }}
          >
            <Copy size={14} strokeWidth={1.75} />
          </button>
        )}
      </span>
    </div>
  )
}

function formatCard(v: string) {
  const digits = v.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(v: string) {
  const digits = v.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

interface DetailsState {
  reason?: string
  notes?: string
  docs?: string[]
  share?: boolean
}

import { Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../store'
import { Button, Disclaimer } from '../ui'
import { ClinicCard, TriageResultCard } from '../components'
import { clinicById } from '../data'

export function TriageResult() {
  const { triage, bookKemiSlot } = useApp()
  const navigate = useNavigate()
  if (!triage) return <Navigate to="/app/check" replace />
  if (triage.level === 'emergency') return <Navigate to="/app/emergency" replace state={{ fromResult: true }} />
  const recommended = triage.recommended.map(clinicById).filter(Boolean)
  const isUrgent = triage.level === 'urgent'

  function bookToday() {
    const id = bookKemiSlot({
      level: 'urgent',
      complaint: triage!.complaint,
      answers: triage!.answers,
      care: triage!.care,
      approvedAt: Date.now(),
    })
    navigate(`/app/booked/${id}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <TriageResultCard level={triage.level} headline={triage.headline} reason={triage.reason} answers={triage.answers} care={triage.care} />

      <p className="body">Recommended care: {triage.recommendedCare}</p>

      <div className="flex flex-wrap gap-3">
        {isUrgent && (
          <Button variant="primary" onClick={bookToday}>
            Book today 4:30 pm
          </Button>
        )}
        <Button variant={isUrgent ? 'secondary' : 'primary'} onClick={() => navigate('/app/care')}>
          Find care near you
        </Button>
        <Button variant="ghost" onClick={() => navigate('/app')}>
          Back to home
        </Button>
      </div>

      <div>
        <h3 className="h3 mb-3">Sola suggests</h3>
        <div className="grid md:grid-cols-2 gap-3 md:gap-4">
          {recommended.map((c) => (
            <ClinicCard key={c!.id} clinic={c!} recommended={isUrgent} />
          ))}
        </div>
      </div>

      <Disclaimer />
    </div>
  )
}

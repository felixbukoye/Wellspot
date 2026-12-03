import { DAY_OPTIONS, RED_TEXT, SYMPTOMS, symptomLabel, type Level, type Triage } from './data'

export interface TriageDraft {
  complaint: string
  symptoms: string[]
  daysId: string
  conditions: string
  severity: number
}

export const emptyDraft: TriageDraft = {
  complaint: '',
  symptoms: [],
  daysId: '',
  conditions: '',
  severity: 5,
}

export function daysLabel(id: string) {
  return DAY_OPTIONS.find((d) => d.id === id)?.label ?? ''
}

function daysCount(id: string) {
  return DAY_OPTIONS.find((d) => d.id === id)?.days ?? 1
}

export function hasRedFlag(draft: TriageDraft) {
  if (draft.symptoms.some((id) => SYMPTOMS.find((s) => s.id === id)?.red)) return true
  if (RED_TEXT.test(draft.complaint)) return true
  return false
}

export function scoreDraft(draft: TriageDraft) {
  const symptomScore = draft.symptoms.reduce((a, id) => a + (SYMPTOMS.find((s) => s.id === id)?.w ?? 0), 0)
  const daysScore = daysCount(draft.daysId) >= 8 ? 3 : daysCount(draft.daysId) >= 5 ? 2 : daysCount(draft.daysId) >= 2 ? 1 : 0
  const condScore = draft.conditions && draft.conditions !== 'None' ? 2 : 0
  return symptomScore + daysScore + condScore
}

export function triageLevel(draft: TriageDraft): Level {
  if (hasRedFlag(draft) || draft.severity >= 9) return 'emergency'
  const score = scoreDraft(draft)
  const hardSymptom = draft.symptoms.some((id) => id === 'worst_headache' || id === 'blood_stool')
  if (score >= 20 || draft.severity >= 7 || hardSymptom) return 'urgent'
  if (score >= 11) return 'soon'
  return 'self'
}

function topSymptom(draft: TriageDraft) {
  const sorted = [...draft.symptoms].sort((a, b) => (SYMPTOMS.find((s) => s.id === b)?.w ?? 0) - (SYMPTOMS.find((s) => s.id === a)?.w ?? 0))
  const id = sorted[0]
  return id ? symptomLabel(id) : 'how you feel'
}

function buildReason(draft: TriageDraft, level: Level) {
  const top = topSymptom(draft).toLowerCase()
  const days = daysLabel(draft.daysId).toLowerCase()
  if (level === 'urgent') return `${topSymptom(draft)} at ${draft.severity} of 10 for ${days} needs a same day visit.`
  if (level === 'soon') return `${topSymptom(draft)} has lasted ${days} and needs a look.`
  return `Rest and fluids should clear ${top} within three days.`
}

function careRows(level: Level) {
  if (level === 'urgent') {
    return [
      { icon: 'calendar', label: 'Book the earliest slot today' },
      { icon: 'clock', label: 'If nothing is free, walk in to urgent care' },
      { icon: 'pill', label: 'Take only medicines you have used before' },
    ]
  }
  if (level === 'soon') {
    return [
      { icon: 'calendar', label: 'Book a visit within three days' },
      { icon: 'thermometer', label: 'Track your temperature twice a day' },
      { icon: 'droplet', label: 'Drink water and rest' },
    ]
  }
  return [
    { icon: 'leaf', label: 'Rest and drink water' },
    { icon: 'thermometer', label: 'Watch the symptom for three days' },
    { icon: 'calendar', label: 'Book a visit if it lasts past three days' },
  ]
}

export function recommendedClinics(level: Level) {
  if (level === 'urgent') return ['wellspot-ikoyi', 'paelon']
  if (level === 'soon') return ['wellspot-ikoyi', 'maridav']
  return ['wellspot-ikoyi', 'ashreek']
}

export function analyze(draft: TriageDraft): Triage {
  const level = triageLevel(draft)
  const headline = level === 'urgent' ? 'This needs care today.' : level === 'soon' ? 'Book a visit in the next few days.' : 'You can manage this at home.'
  const answers: string[] = []
  if (draft.complaint) answers.push(draft.complaint)
  for (const id of draft.symptoms.slice(0, 4)) answers.push(symptomLabel(id))
  if (draft.daysId) answers.push(daysLabel(draft.daysId))
  if (draft.complaint || draft.symptoms.length) answers.push(`${draft.severity} of 10`)
  if (draft.conditions && draft.conditions !== 'None') answers.push(draft.conditions)
  return {
    level,
    headline,
    reason: buildReason(draft, level),
    answers,
    care: careRows(level),
    recommended: recommendedClinics(level),
    complaint: draft.complaint,
  }
}

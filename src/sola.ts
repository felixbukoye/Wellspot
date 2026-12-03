import type { CareStep, CaseRecord, Level, Triage, TriageLevel } from './data'

export const RED_FLAGS =
  /chest pain|shortness of breath|short of breath|trouble breathing|can.?t breathe|cannot breathe|severe bleeding|bleeding (a lot|badly|heavily)|cough(ing)? (up )?blood|blood in (my )?cough|stroke|face droop|slurred|weak(ness)? on one side|self.?harm|suicid|kill myself|end my life/i

export type ScenarioId = 's1' | 's2' | 's4'
export type Detect = 'emergency' | ScenarioId | 'unclear'

export const OPEN_Q = 'What has been bothering you? Describe what you feel.'
export const DETAIL_Q = 'Tell me a bit more. What do you feel, and when did it start?'
export const SLIDER_Q = 'How strong does it feel right now? Slide from 1 to 10.'

export interface SolaStep {
  id: string
  text: string
  kind: 'choice' | 'slider'
  options?: string[]
  multi?: boolean
  flag?: string
}

export function detectScenario(text: string): Detect {
  if (RED_FLAGS.test(text)) return 'emergency'
  const t = text.toLowerCase()
  const headache = /headache|head hurts|migraine/.test(t)
  const fever = /fever|temperature|hot|shivering|chills/.test(t)
  const throat = /sore throat|throat/.test(t)
  const nose = /runny nose|nose|catarrh|sneez/.test(t)
  const cough = /cough/.test(t)
  const weeks = /week/.test(t)
  if (headache && fever) return 's1'
  if (throat && nose) return 's2'
  if (cough && weeks) return 's4'
  return 'unclear'
}

const GP_CARE = 'General practitioner (GP)'

function make(
  level: Level,
  headline: string,
  reason: string,
  care: CareStep[],
  complaint: string,
  answers: string[],
): Triage {
  return { level, headline, reason, care, complaint, answers, recommended: ['lekki-family'], recommendedCare: GP_CARE }
}

export const SCENARIOS: Record<ScenarioId, { steps: SolaStep[]; result: (complaint: string, answers: string[]) => Triage }> = {
  s1: {
    steps: [
      { id: 's1-temp', text: 'How high has your temperature been?', kind: 'choice', options: ['39 degrees or higher', '38 to 39 degrees', 'Have not measured'] },
      { id: 's1-other', text: 'Any other symptoms?', kind: 'choice', options: ['Chills', 'Body aches', 'Nausea', 'None of these'], multi: true },
      { id: 's1-travel', text: 'Any travel outside Lagos in the last two weeks?', kind: 'choice', options: ['Yes', 'No'] },
    ],
    result: (complaint, answers) =>
      make(
        'urgent',
        'This needs care today.',
        'Fever with a headache for 2 days needs a same day visit.',
        [
          { icon: 'calendar', label: 'Book the earliest slot today' },
          { icon: 'thermometer', label: 'Check your temperature every six hours' },
          { icon: 'droplet', label: 'Drink water and rest' },
        ],
        complaint,
        answers,
      ),
  },
  s2: {
    steps: [
      { id: 's2-fever', text: 'Do you have a fever?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 's2-breath', text: 'Any trouble breathing?', kind: 'choice', options: ['Yes', 'No'], flag: 'Yes' },
    ],
    result: (complaint, answers) =>
      make(
        'self',
        'You can manage this at home.',
        'Rest and fluids should clear a sore throat and runny nose within three days.',
        [
          { icon: 'leaf', label: 'Rest and drink warm fluids' },
          { icon: 'thermometer', label: 'Watch for fever' },
          { icon: 'calendar', label: 'Book a visit if it lasts past a week' },
        ],
        complaint,
        answers,
      ),
  },
  s4: {
    steps: [
      { id: 's4-blood', text: 'Any blood when you cough?', kind: 'choice', options: ['Yes', 'No'], flag: 'Yes' },
      { id: 's4-weight', text: 'Losing weight without trying?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 's4-fever', text: 'Fever most evenings?', kind: 'choice', options: ['Yes', 'No'] },
    ],
    result: (complaint, answers) =>
      make(
        'soon',
        'Book a GP visit this week.',
        'A cough past three weeks needs a GP to take a look.',
        [
          { icon: 'calendar', label: 'Book a GP visit this week' },
          { icon: 'clipboard', label: 'Note any weight change or night sweats' },
          { icon: 'leaf', label: 'Avoid smoke and dust' },
        ],
        complaint,
        answers,
      ),
  },
}

export function buildUnsure(complaint: string, answers: string[]): Triage {
  return {
    level: 'unsure',
    headline: 'Sola is not sure what this is.',
    reason: 'Speak to a clinician. A GP can take a look and sort it out.',
    answers,
    care: [
      { icon: 'stethoscope', label: 'Speak to a GP' },
      { icon: 'calendar', label: 'Book a visit this week' },
    ],
    recommended: ['lekki-family'],
    recommendedCare: GP_CARE,
    complaint,
  }
}

/* Generic care rows per level, used when reopening a saved check */
export function careForLevel(level: TriageLevel): CareStep[] {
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
  if (level === 'unsure') {
    return [
      { icon: 'stethoscope', label: 'Speak to a GP' },
      { icon: 'calendar', label: 'Book a visit this week' },
    ]
  }
  return [
    { icon: 'leaf', label: 'Rest and drink water' },
    { icon: 'thermometer', label: 'Watch the symptom for three days' },
    { icon: 'calendar', label: 'Book a visit if it lasts past three days' },
  ]
}

/* Rebuild a viewable triage from a saved check */
export function triageFromCase(c: CaseRecord): Triage {
  return {
    level: c.level,
    headline: c.headline,
    reason: c.reason,
    answers: c.answers,
    care: careForLevel(c.level),
    recommended: ['lekki-family'],
    recommendedCare: GP_CARE,
    complaint: c.complaint,
  }
}

import type { CareStep, CaseRecord, Level, Triage, TriageLevel } from './data'

export const RED_FLAGS =
  /chest pain|shortness of breath|short of breath|trouble breathing|can.?t breathe|cannot breathe|severe bleeding|bleeding (a lot|badly|heavily)|cough(ing)? (up )?blood|blood in (my )?cough|stroke|face droop|slurred|weak(ness)? on one side|self.?harm|suicid|kill myself|end my life/i

export type ScenarioId = 's1' | 's2' | 's4'
export type Detect = 'emergency' | ScenarioId | 'unclear'

export const OPEN_HINT = 'Describe it in your own words'

export const EXAMPLES = [
  'Headache and fever for 2 days',
  'Rash on my child’s arms',
  'Chest pain on stairs',
  'Cough for 3 weeks',
  'Sore throat',
]

export const DURATIONS = [
  { id: 'today', label: 'Today' },
  { id: 'd23', label: '2 to 3 days' },
  { id: 'week', label: 'About a week' },
  { id: 'wk2', label: '2 weeks or more' },
]

export const BODY_ZONES = [
  { id: 'head', label: 'Head' },
  { id: 'chest', label: 'Chest' },
  { id: 'abdomen', label: 'Abdomen' },
  { id: 'arms', label: 'Arms' },
  { id: 'legs', label: 'Legs' },
  { id: 'skin', label: 'Skin' },
]

export interface Intake {
  who: 'me' | 'someone'
  age: string
  sex: string
  text: string
  zones: string[]
  durationId: string
}

export const emptyIntake: Intake = { who: 'me', age: '', sex: '', text: '', zones: [], durationId: '' }

export interface SolaStep {
  id: string
  text: string
  kind: 'choice' | 'slider'
  options?: string[]
  multi?: boolean
  flag?: string
}

export function isRedFlag(text: string) {
  return RED_FLAGS.test(text)
}

export function detectScenario(intake: Intake): Detect {
  if (isRedFlag(intake.text)) return 'emergency'
  const t = intake.text.toLowerCase()
  const headache = /headache|head hurts|migraine/.test(t) || intake.zones.includes('head')
  const fever = /fever|temperature|hot|shivering|chills/.test(t)
  const throat = /sore throat|throat/.test(t)
  const nose = /runny nose|nose|catarrh|sneez/.test(t)
  const cough = /cough/.test(t) || intake.zones.includes('chest')
  const longCough = /week/.test(t) || intake.durationId === 'wk2'
  if ((/chest pain|pain.*chest/.test(t) && intake.zones.includes('chest')) || /chest pain/.test(t)) return 'emergency'
  if (headache && fever) return 's1'
  if (throat && (nose || fever)) return 's2'
  if (cough && longCough) return 's4'
  return 'unclear'
}

export function isVague(intake: Intake) {
  const words = intake.text.trim().split(/\s+/).filter(Boolean).length
  return words < 4 && detectScenario(intake) === 'unclear'
}

const GP_CARE = 'General practitioner (GP)'
export const DETAIL_Q = 'Tell me a bit more. Where does it hurt and when did it start?'
export const SLIDER_Q = 'How strong does it feel right now? Slide from 1 to 10.'

export const SCENARIOS: Record<ScenarioId, { steps: SolaStep[]; result: (intake: Intake, chips: string[]) => Triage }> = {
  s1: {
    steps: [
      { id: 's1-temp', text: 'How high has your temperature been?', kind: 'choice', options: ['39 degrees or higher', 'About 38.5 degrees', 'Have not measured'] },
      { id: 's1-other', text: 'Any other symptoms?', kind: 'choice', options: ['Chills', 'Body aches', 'Nausea', 'None of these'], multi: true },
      { id: 's1-travel', text: 'Any travel outside Lagos in the last two weeks?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 'severity', text: SLIDER_Q, kind: 'slider' },
    ],
    result: (intake, chips) => ({
      level: 'urgent',
      headline: 'Get checked today',
      reason: 'Fever with a headache for 2 days needs a doctor today. You may need tests, such as a malaria test.',
      answers: orderUrgentChips(chips),
      care: [
        { icon: 'calendar', label: 'Book a GP appointment today' },
        { icon: 'droplet', label: 'Drink water and keep cool' },
        { icon: 'thermometer', label: 'Track your temperature every six hours' },
      ],
      recommended: ['lekki-family'],
      recommendedCare: GP_CARE,
      complaint: intake.text,
      date: todayISO(),
    }),
  },
  s2: {
    steps: [
      { id: 's2-fever', text: 'Do you have a fever?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 's2-breath', text: 'Any trouble breathing?', kind: 'choice', options: ['Yes', 'No'], flag: 'Yes' },
      { id: 's2-worse', text: 'Is the pain getting worse?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 'severity', text: SLIDER_Q, kind: 'slider' },
    ],
    result: (intake, chips) => ({
      level: 'self',
      headline: 'You can manage this at home',
      reason: 'Rest and fluids should clear a sore throat and runny nose within three days.',
      answers: chips,
      care: [
        { icon: 'leaf', label: 'Rest and drink warm fluids' },
        { icon: 'thermometer', label: 'Watch for fever' },
        { icon: 'calendar', label: 'Book a visit if it lasts past a week' },
      ],
      recommended: ['lekki-family'],
      recommendedCare: GP_CARE,
      complaint: intake.text,
      date: todayISO(),
    }),
  },
  s4: {
    steps: [
      { id: 's4-blood', text: 'Any blood when you cough?', kind: 'choice', options: ['Yes', 'No'], flag: 'Yes' },
      { id: 's4-weight', text: 'Losing weight without trying?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 's4-fever', text: 'Fever most evenings?', kind: 'choice', options: ['Yes', 'No'] },
      { id: 'severity', text: SLIDER_Q, kind: 'slider' },
    ],
    result: (intake, chips) => ({
      level: 'soon',
      headline: 'Book a GP visit this week',
      reason: 'A cough past three weeks needs a GP to take a look.',
      answers: chips,
      care: [
        { icon: 'calendar', label: 'Book a GP visit this week' },
        { icon: 'clipboard', label: 'Note any weight change or night sweats' },
        { icon: 'leaf', label: 'Avoid smoke and dust' },
      ],
      recommended: ['lekki-family'],
      recommendedCare: GP_CARE,
      complaint: intake.text,
      date: todayISO(),
    }),
  },
}

/* Key answer order for the urgent demo path: fever, headache, travel, then the rest */
function orderUrgentChips(chips: string[]): string[] {
  const pick = (p: (c: string) => boolean) => chips.filter(p)
  return [
    ...pick((c) => c.startsWith('Fever ')),
    ...pick((c) => c === 'Headache'),
    ...pick((c) => c.startsWith('Recent travel')),
    ...chips.filter((c) => !c.startsWith('Fever ') && c !== 'Headache' && !c.startsWith('Recent travel')),
  ]
}

export function chipFor(stepId: string, choice: string, intake: Intake): string | null {
  switch (stepId) {
    case 's1-temp':
      if (choice === 'About 38.5 degrees') return 'Fever 38.5°C'
      if (choice === '39 degrees or higher') return 'Fever 39°C or higher'
      return 'Fever not measured'
    case 's1-travel':
      return `Recent travel: ${choice.toLowerCase()}`
    case 's2-fever':
      return `Fever: ${choice.toLowerCase()}`
    case 's2-breath':
      return `Trouble breathing: ${choice.toLowerCase()}`
    case 's2-worse':
      return `Getting worse: ${choice.toLowerCase()}`
    case 's4-blood':
      return `Blood in cough: ${choice.toLowerCase()}`
    case 's4-weight':
      return `Weight loss: ${choice.toLowerCase()}`
    case 's4-fever':
      return `Evening fevers: ${choice.toLowerCase()}`
    case 's1-other':
      if (choice === 'None of these') return null
      return choice
    default:
      return null
  }
}

/* One or two chips that describe the complaint itself */
export function complaintChips(intake: Intake): string[] {
  const t = intake.text.toLowerCase()
  const chips: string[] = []
  if (/headache|head hurts|migraine/.test(t) || intake.zones.includes('head')) chips.push('Headache')
  if (/sore throat|throat/.test(t)) chips.push('Sore throat')
  if (/runny nose|nose|catarrh/.test(t)) chips.push('Runny nose')
  if (/cough/.test(t)) chips.push('Cough')
  if (/rash|skin|spots/.test(t) || intake.zones.includes('skin')) chips.push('Rash')
  if (/ear/.test(t)) chips.push('Ear pain')
  return chips.slice(0, 2)
}

export function durationChip(intake: Intake): string | null {
  if (!intake.durationId) return null
  const d = DURATIONS.find((x) => x.id === intake.durationId)
  return d ? d.label : null
}

export function buildUnsure(intake: Intake): Triage {
  return {
    level: 'unsure',
    headline: 'Sola is not sure what this is.',
    reason: 'Speak to a clinician. A GP can take a look and sort it out.',
    answers: [...complaintChips(intake), durationChip(intake)].filter(Boolean) as string[],
    care: [
      { icon: 'stethoscope', label: 'Speak to a GP' },
      { icon: 'calendar', label: 'Book a visit this week' },
    ],
    recommended: ['lekki-family'],
    recommendedCare: GP_CARE,
    complaint: intake.text,
    date: todayISO(),
  }
}

/* Care rows per level, used when reopening a saved check */
export function careForLevel(level: TriageLevel): CareStep[] {
  if (level === 'urgent') {
    return [
      { icon: 'calendar', label: 'Book a GP appointment today' },
      { icon: 'droplet', label: 'Drink water and keep cool' },
      { icon: 'thermometer', label: 'Track your temperature every six hours' },
    ]
  }
  if (level === 'soon') {
    return [
      { icon: 'calendar', label: 'Book a GP visit this week' },
      { icon: 'clipboard', label: 'Note any weight change or night sweats' },
      { icon: 'leaf', label: 'Avoid smoke and dust' },
    ]
  }
  if (level === 'unsure') {
    return [
      { icon: 'stethoscope', label: 'Speak to a GP' },
      { icon: 'calendar', label: 'Book a visit this week' },
    ]
  }
  return [
    { icon: 'leaf', label: 'Rest and drink warm fluids' },
    { icon: 'thermometer', label: 'Watch for fever' },
    { icon: 'calendar', label: 'Book a visit if it lasts past a week' },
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
    date: isoFromTimestamp(c.createdAt),
  }
}

/* Explanation copy for S11 */
export function explainFor(level: TriageLevel, complaint: string): { drove: string; change: string[]; limits: string[] } {
  if (level === 'urgent') {
    return {
      drove: `Fever with a headache for 2 days is the main factor. That combination needs tests soon.`,
      change: [
        'A temperature that stays normal for a day could lower the level.',
        'New symptoms like a rash or confusion could raise it.',
      ],
      limits: [
        'Sola cannot see you or run a malaria test.',
        'It does not know your full medical history.',
      ],
    }
  }
  if (level === 'soon') {
    return {
      drove: `A ${complaint.toLowerCase().includes('cough') ? 'cough past three weeks' : 'problem lasting weeks'} is the main factor.`,
      change: [
        'Blood in the cough or weight loss would raise the level.',
        'The cough clearing in a few days would lower it.',
      ],
      limits: [
        'Sola cannot listen to your chest.',
        'It cannot tell an infection from an allergy.',
      ],
    }
  }
  return {
    drove: 'Short lasting symptoms without warning signs are the main factor.',
    change: [
      'A fever or trouble breathing would raise the level.',
      'Symptoms that last past a week need a visit.',
    ],
    limits: [
      'Sola cannot see the affected area.',
      'It does not know your full medical history.',
    ],
  }
}

function todayISO() {
  const d = new Date()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function isoFromTimestamp(ts: number) {
  const d = new Date(ts)
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

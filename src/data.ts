export type Level = 'emergency' | 'urgent' | 'soon' | 'self'
export type TriageLevel = Level | 'unsure'
export type ApptStatus = 'booked' | 'checked_in' | 'completed' | 'no_show' | 'cancelled'
export type Specialty = 'general' | 'paediatrics' | 'dermatology' | 'ent' | 'internal'

export interface Doctor {
  name: string
  role: string
  specialist?: boolean
}

export interface Clinic {
  id: string
  name: string
  area: string
  address: string
  distanceMin: number
  price: number
  specialistPrice?: number
  specialties: Specialty[]
  walkIn?: boolean
  hours: string
  about: string
  services: string[]
  doctors: Doctor[]
}

export interface Hospital {
  id: string
  name: string
  area: string
  distanceMin: number
  maps: string
}

export interface Appointment {
  id: string
  clinicId: string
  doctor: string
  date: string
  time: string
  reason: string
  price: number
  status: ApptStatus
  reminder: boolean
  createdAt: number
}

export interface CaseRecord {
  id: string
  createdAt: number
  level: TriageLevel
  complaint: string
  headline: string
  reason: string
  answers: string[]
}

export interface Reminder {
  id: string
  title: string
  time: string
  repeat: 'Daily' | 'Weekly' | 'Once'
  on: boolean
}

export interface Notif {
  id: string
  title: string
  body: string
  time: string
  kind: 'visit' | 'result' | 'reminder'
  read: boolean
}

export interface Session {
  name: string
  email: string
  phone: string
  side: 'patient' | 'clinic'
}

export interface HealthDetails {
  age: string
  sex: '' | 'Female' | 'Male' | 'Other'
  location: string
  conditions: string[]
  allergies: string[]
  medicines: string[]
}

export interface CareStep {
  icon: string
  label: string
}

export interface Triage {
  level: TriageLevel
  headline: string
  reason: string
  answers: string[]
  care: CareStep[]
  recommended: string[]
  recommendedCare: string
  complaint: string
}

export interface TriageSummary {
  level: Level
  complaint: string
  answers: string[]
  care: CareStep[]
  approvedAt: number
}

export interface ClinicRow {
  id: string
  time: string
  patient: string
  reason: string
  level?: Level
  status: ApptStatus
}

export const PATIENT = {
  name: 'Kemi Balogun',
  age: 31,
  city: 'Lekki, Lagos',
}

export const SPECIALTY_LABELS: Record<Specialty, string> = {
  general: 'GP',
  paediatrics: 'Paediatrics',
  dermatology: 'Dermatology',
  ent: 'ENT',
  internal: 'Internal medicine',
}

export const CLINICS: Clinic[] = [
  {
    id: 'lekki-family',
    name: 'Lekki Family Clinic',
    area: 'Lekki Phase 1',
    address: '14 Admiralty Way, Lekki Phase 1',
    distanceMin: 10,
    price: 15000,
    specialistPrice: 25000,
    specialties: ['general', 'paediatrics'],
    hours: 'Open until 8:00 pm',
    about: 'Everyday care for adults and children. Book ahead or walk in during opening hours.',
    services: ['GP consultation', 'Paediatrics', 'Vaccination', 'Lab tests', 'Wound care'],
    doctors: [
      { name: 'Dr Amaka Eze', role: 'GP' },
      { name: 'Dr Tunde Bello', role: 'GP and manager' },
      { name: 'Dr Funmi Adeoye', role: 'Paediatrics', specialist: true },
    ],
  },
  {
    id: 'ikoyi-medical',
    name: 'Ikoyi Medical Practice',
    area: 'Ikoyi',
    address: '34B Kingsway Road, Ikoyi',
    distanceMin: 20,
    price: 20000,
    specialistPrice: 35000,
    specialties: ['general', 'dermatology'],
    hours: 'Open until 7:00 pm',
    about: 'GP care and dermatology in a quiet practice. Book ahead for evening slots.',
    services: ['GP consultation', 'Dermatology', 'Skin screening', 'Pharmacy'],
    doctors: [
      { name: 'Dr Rita Okafor', role: 'GP' },
      { name: 'Dr Bola Adefarasin', role: 'Dermatologist', specialist: true },
    ],
  },
  {
    id: 'ajah-wellness',
    name: 'Ajah Wellness Hospital',
    area: 'Ajah',
    address: '9 Lekki Epe Expressway, Ajah',
    distanceMin: 25,
    price: 18000,
    specialties: ['general', 'ent'],
    hours: 'Open until 10:00 pm',
    about: 'GP and ENT care with a lab and pharmacy on site.',
    services: ['GP consultation', 'ENT care', 'Lab tests', 'Pharmacy'],
    doctors: [
      { name: 'Dr Grace Uche', role: 'GP' },
      { name: 'Dr Kunle Shonibare', role: 'ENT specialist', specialist: true },
    ],
  },
  {
    id: 'yaba-care',
    name: 'Yaba Care Centre',
    area: 'Yaba',
    address: '2 Hughes Avenue, Yaba',
    distanceMin: 35,
    price: 12000,
    specialties: ['general', 'internal'],
    hours: 'Open until 6:00 pm',
    about: 'General and internal medicine appointments with same day lab results.',
    services: ['GP consultation', 'Internal medicine', 'Lab tests', 'Pharmacy'],
    doctors: [
      { name: 'Dr Sola Adeyemi', role: 'GP' },
      { name: 'Dr Chidi Nwosu', role: 'Internal medicine' },
    ],
  },
  {
    id: 'surulere-community',
    name: 'Surulere Community Clinic',
    area: 'Surulere',
    address: '17 Adeniran Ogunsanya Street, Surulere',
    distanceMin: 40,
    price: 8000,
    walkIn: true,
    specialties: ['general'],
    hours: 'Open until 9:00 pm',
    about: 'Low cost GP care. Walk-ins welcome every day.',
    services: ['GP consultation', 'Walk-in care', 'First aid', 'Referrals'],
    doctors: [{ name: 'Dr Nnamdi Ibe', role: 'GP' }],
  },
]

export function clinicById(id: string) {
  return CLINICS.find((c) => c.id === id)
}

export const EMERGENCY_HOSPITALS: Hospital[] = [
  { id: 'reddington', name: 'Reddington Hospital', area: 'Victoria Island', distanceMin: 20, maps: 'Reddington Hospital Victoria Island Lagos' },
  { id: 'paelon', name: 'Paelon Memorial Hospital', area: 'Victoria Island', distanceMin: 25, maps: 'Paelon Memorial Hospital Victoria Island Lagos' },
  { id: 'luth', name: 'Lagos University Teaching Hospital', area: 'Idi-Araba', distanceMin: 45, maps: 'Lagos University Teaching Hospital Idi-Araba' },
]

export const KEMI_VISIT_ID = 'v6'

export const CLINIC_TODAY: ClinicRow[] = [
  { id: 'v1', time: '9:00 am', patient: 'Sade Johnson', reason: 'Follow-up', status: 'booked' },
  { id: 'v2', time: '10:30 am', patient: 'Emeka Obi', reason: 'Cough for 3 weeks', level: 'soon', status: 'booked' },
  { id: 'v3', time: '11:30 am', patient: 'Hauwa Musa', reason: 'Child with a rash', level: 'soon', status: 'booked' },
  { id: 'v4', time: '2:00 pm', patient: 'David Ade', reason: 'Annual check-up', status: 'booked' },
  { id: 'v5', time: '3:15 pm', patient: 'Ife Coker', reason: 'Sore throat', level: 'self', status: 'booked' },
  { id: 'v6', time: '4:30 pm', patient: 'Kemi Balogun', reason: 'Fever and headache for 2 days', level: 'urgent', status: 'booked' },
]

export const CLINIC_STATS = { visits: 6, urgent: 1, noShows: 2 }

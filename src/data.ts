export type Level = 'emergency' | 'urgent' | 'soon' | 'self'
export type TriageLevel = Level | 'unsure'
export type ApptStatus = 'booked' | 'checked_in' | 'completed' | 'no_show' | 'cancelled'
export type Specialty = 'general' | 'paediatrics' | 'dermatology' | 'ent' | 'internal'

export interface Doctor {
  name: string
  role: string
  specialist?: boolean
  photo?: string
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
  hmo?: boolean
  availableToday?: boolean
  phone?: string
  photo?: string
  hours: string
  about: string
  services: string[]
  prices: { label: string; amount: number }[]
  doctors: Doctor[]
  mapPos: { x: number; y: number }
}

export interface Hospital {
  id: string
  name: string
  area: string
  km: string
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
  payment?: 'paid' | 'at_clinic' | 'pending'
  notes?: string
  docs?: string[]
  shared?: boolean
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
  date?: string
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
  age?: number
  sex?: string
  phone?: string
  doctor?: string
  shared?: boolean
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
    photo: '/img/clinic-lekki.jpg',
    name: 'Lekki Family Clinic',
    area: 'Lekki Phase 1',
    address: '14 Admiralty Way, Lekki Phase 1',
    distanceMin: 10,
    price: 15000,
    specialistPrice: 25000,
    specialties: ['general', 'paediatrics'],
    hmo: true,
    availableToday: true,
    phone: '0801 900 0800',
    hours: 'Open until 8:00 pm',
    about: 'Everyday care for adults and children. Book ahead or walk in during opening hours.',
    services: ['GP consultation', 'Paediatrics', 'Vaccination', 'Lab tests', 'Wound care'],
    prices: [
      { label: 'GP consultation', amount: 15000 },
      { label: 'Specialist consultation', amount: 25000 },
      { label: 'Lab tests', amount: 8000 },
      { label: 'Vaccination', amount: 10000 },
    ],
    doctors: [
      { name: 'Dr Amaka Eze', role: 'GP', photo: '/img/doctor-amaka.jpg' },
      { name: 'Dr Tunde Bello', role: 'GP and manager', photo: '/img/doctor-tunde.jpg' },
      { name: 'Dr Funmi Adeoye', role: 'Paediatrics', specialist: true, photo: '/img/doctor-funmi.jpg' },
    ],
    mapPos: { x: 46, y: 38 },
  },
  {
    id: 'ikoyi-medical',
    photo: '/img/clinic-ikoyi.jpg',
    name: 'Ikoyi Medical Practice',
    area: 'Ikoyi',
    address: '34B Kingsway Road, Ikoyi',
    distanceMin: 20,
    price: 20000,
    specialistPrice: 35000,
    specialties: ['general', 'dermatology'],
    hmo: true,
    hours: 'Open until 7:00 pm',
    about: 'GP care and dermatology in a quiet practice. Book ahead for evening slots.',
    services: ['GP consultation', 'Dermatology', 'Skin screening', 'Pharmacy'],
    prices: [
      { label: 'GP consultation', amount: 20000 },
      { label: 'Specialist consultation', amount: 35000 },
      { label: 'Skin screening', amount: 15000 },
    ],
    doctors: [
      { name: 'Dr Rita Okafor', role: 'GP' },
      { name: 'Dr Bola Adefarasin', role: 'Dermatologist', specialist: true },
    ],
    mapPos: { x: 62, y: 56 },
  },
  {
    id: 'ajah-wellness',
    photo: '/img/clinic-ajah.jpg',
    name: 'Ajah Wellness Hospital',
    area: 'Ajah',
    address: '9 Lekki Epe Expressway, Ajah',
    distanceMin: 25,
    price: 18000,
    specialties: ['general', 'ent'],
    availableToday: true,
    hours: 'Open until 10:00 pm',
    about: 'GP and ENT care with a lab and pharmacy on site.',
    services: ['GP consultation', 'ENT care', 'Lab tests', 'Pharmacy'],
    prices: [
      { label: 'GP consultation', amount: 18000 },
      { label: 'Specialist consultation', amount: 28000 },
      { label: 'Lab tests', amount: 7000 },
    ],
    doctors: [
      { name: 'Dr Grace Uche', role: 'GP' },
      { name: 'Dr Kunle Shonibare', role: 'ENT specialist', specialist: true },
    ],
    mapPos: { x: 38, y: 16 },
  },
  {
    id: 'yaba-care',
    photo: '/img/clinic-yaba.jpg',
    name: 'Yaba Care Centre',
    area: 'Yaba',
    address: '2 Hughes Avenue, Yaba',
    distanceMin: 35,
    price: 12000,
    specialties: ['general', 'internal'],
    hours: 'Open until 6:00 pm',
    about: 'General and internal medicine appointments with same day lab results.',
    services: ['GP consultation', 'Internal medicine', 'Lab tests', 'Pharmacy'],
    prices: [
      { label: 'GP consultation', amount: 12000 },
      { label: 'Specialist consultation', amount: 22000 },
      { label: 'Lab tests', amount: 6000 },
    ],
    doctors: [
      { name: 'Dr Sola Adeyemi', role: 'GP' },
      { name: 'Dr Chidi Nwosu', role: 'Internal medicine' },
    ],
    mapPos: { x: 66, y: 80 },
  },
  {
    id: 'surulere-community',
    photo: '/img/clinic-surulere.jpg',
    name: 'Surulere Community Clinic',
    area: 'Surulere',
    address: '17 Adeniran Ogunsanya Street, Surulere',
    distanceMin: 40,
    price: 8000,
    walkIn: true,
    availableToday: true,
    specialties: ['general'],
    hours: 'Open until 9:00 pm',
    about: 'Low cost GP care. Walk-ins welcome every day.',
    services: ['GP consultation', 'Walk-in care', 'First aid', 'Referrals'],
    prices: [
      { label: 'GP consultation', amount: 8000 },
      { label: 'First aid', amount: 5000 },
      { label: 'Lab tests', amount: 5000 },
    ],
    doctors: [{ name: 'Dr Nnamdi Ibe', role: 'GP' }],
    mapPos: { x: 22, y: 74 },
  },
]

export function clinicById(id: string) {
  return CLINICS.find((c) => c.id === id)
}

export const CLINIC_AREAS = ['Lekki Phase 1', 'Ikoyi', 'Ajah', 'Yaba', 'Surulere']

export function weekHoursFor(c: Clinic): { day: string; time: string }[] {
  if (c.walkIn) {
    return [
      { day: 'Monday to Friday', time: '7:00 am to 9:00 pm' },
      { day: 'Saturday', time: '8:00 am to 9:00 pm' },
      { day: 'Sunday', time: '9:00 am to 6:00 pm' },
    ].map((r) => r)
  }
  const close = c.hours.replace('Open until ', '')
  const open = c.id === 'ajah-wellness' ? '8:00 am' : '8:00 am'
  return [
    { day: 'Monday to Friday', time: `${open} to ${close}` },
    { day: 'Saturday', time: `9:00 am to ${close === '8:00 pm' ? '6:00 pm' : close}` },
    { day: 'Sunday', time: 'Closed' },
  ]
}

export const EMERGENCY_HOSPITALS: Hospital[] = [
  { id: 'lekki-general', name: 'Lekki General Hospital', area: 'Lekki Phase 1', km: '2.1', maps: 'Lekki General Hospital Lagos' },
  { id: 'vi-emergency', name: 'Victoria Island Emergency Centre', area: 'Victoria Island', km: '4.5', maps: 'Victoria Island Emergency Centre Lagos' },
  { id: 'ajah-medical', name: 'Ajah Medical Centre', area: 'Ajah', km: '6.0', maps: 'Ajah Medical Centre Lagos' },
]

export const KEMI_VISIT_ID = 'v6'

export const CLINIC_TODAY: ClinicRow[] = [
  { id: 'v1', time: '9:00 am', patient: 'Sade Johnson', reason: 'Follow-up', status: 'completed', age: 34, sex: 'Female', phone: '0803 201 4455', doctor: 'Dr Amaka Eze' },
  { id: 'v2', time: '10:30 am', patient: 'Emeka Obi', reason: 'Cough for 3 weeks', level: 'soon', status: 'completed', age: 47, sex: 'Male', phone: '0805 332 1188', doctor: 'Dr Tunde Bello' },
  { id: 'v3', time: '11:30 am', patient: 'Hauwa Musa', reason: 'Child with a rash', level: 'soon', status: 'checked_in', age: 29, sex: 'Female', phone: '0809 445 6677', doctor: 'Dr Amaka Eze' },
  { id: 'v4', time: '2:00 pm', patient: 'David Ade', reason: 'Annual check-up', status: 'booked', age: 41, sex: 'Male', phone: '0802 778 9900', doctor: 'Dr Funmi Adeoye' },
  { id: 'v5', time: '3:15 pm', patient: 'Ife Coker', reason: 'Sore throat', level: 'self', status: 'booked', age: 24, sex: 'Female', phone: '0801 556 2233', doctor: 'Dr Amaka Eze' },
  { id: 'v6', time: '4:30 pm', patient: 'Kemi Balogun', reason: 'Fever and headache for 2 days', level: 'urgent', status: 'booked', age: 31, sex: 'Female', phone: '0801 234 5678', doctor: 'Dr Amaka Eze', shared: true },
]

export const CLINIC_STATS = { visits: 6, urgent: 1, noShows: 2 }

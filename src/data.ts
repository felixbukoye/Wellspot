export type Level = 'emergency' | 'urgent' | 'soon' | 'self'
export type ApptStatus = 'booked' | 'checked_in' | 'completed' | 'no_show' | 'cancelled'
export type Specialty = 'general' | 'paediatrics' | 'womens' | 'emergency' | 'dental' | 'eye' | 'maternity' | 'imaging' | 'lab'

export interface Doctor {
  name: string
  specialty: string
}

export interface Clinic {
  id: string
  name: string
  area: string
  address: string
  distanceMin: number
  price: number
  specialties: Specialty[]
  emergency: boolean
  hours: string
  about: string
  services: string[]
  doctors: Doctor[]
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
  level: Level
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

export interface Triage {
  level: Level
  headline: string
  reason: string
  answers: string[]
  care: { icon: string; label: string }[]
  recommended: string[]
  complaint: string
}

export const SPECIALTY_LABELS: Record<Specialty, string> = {
  general: 'General care',
  paediatrics: 'Paediatrics',
  womens: "Women's health",
  emergency: 'Emergency care',
  dental: 'Dental care',
  eye: 'Eye care',
  maternity: 'Maternity',
  imaging: 'Imaging',
  lab: 'Lab tests',
}

export const SYMPTOMS: { id: string; label: string; w: number; red?: boolean }[] = [
  { id: 'fever', label: 'Fever', w: 4 },
  { id: 'chills', label: 'Chills', w: 3 },
  { id: 'sweating', label: 'Night sweats', w: 3 },
  { id: 'headache', label: 'Headache', w: 3 },
  { id: 'worst_headache', label: 'Worst headache ever', w: 7 },
  { id: 'sore_throat', label: 'Sore throat', w: 2 },
  { id: 'dry_cough', label: 'Dry cough', w: 2 },
  { id: 'runny_nose', label: 'Runny nose', w: 1 },
  { id: 'sneezing', label: 'Sneezing', w: 1 },
  { id: 'chest_pain', label: 'Chest pain', w: 10, red: true },
  { id: 'breathing', label: 'Difficulty breathing', w: 10, red: true },
  { id: 'wheeze', label: 'Wheezing', w: 3 },
  { id: 'stomach_pain', label: 'Stomach pain', w: 4 },
  { id: 'nausea', label: 'Nausea', w: 3 },
  { id: 'vomiting', label: 'Vomiting', w: 4 },
  { id: 'diarrhoea', label: 'Diarrhoea', w: 4 },
  { id: 'blood_stool', label: 'Blood in stool', w: 7 },
  { id: 'body_aches', label: 'Body aches', w: 2 },
  { id: 'joint_pain', label: 'Joint pain', w: 3 },
  { id: 'back_pain', label: 'Back pain', w: 3 },
  { id: 'ear_pain', label: 'Ear pain', w: 4 },
  { id: 'eye_redness', label: 'Red, itchy eyes', w: 2 },
  { id: 'skin_rash', label: 'Skin rash', w: 3 },
  { id: 'painful_urination', label: 'Pain when peeing', w: 5 },
  { id: 'dizziness', label: 'Dizziness', w: 4 },
  { id: 'slurred_speech', label: 'Slurred speech', w: 10, red: true },
  { id: 'one_side_weak', label: 'Weakness on one side', w: 10, red: true },
  { id: 'seizure', label: 'Seizure', w: 10, red: true },
  { id: 'fainting', label: 'Fainting', w: 9, red: true },
  { id: 'heavy_bleeding', label: 'Heavy bleeding', w: 10, red: true },
]

export const DAY_OPTIONS = [
  { id: 'lt1', label: 'Under a day', days: 1 },
  { id: 'd23', label: '2 to 3 days', days: 3 },
  { id: 'd46', label: '4 to 6 days', days: 5 },
  { id: 'wk', label: 'A week or more', days: 8 },
]

export const RED_TEXT = /chest pain|can'?t breathe|cannot breathe|not breathing|unconscious|passed out|seizure|convuls|heavy bleed|bleeding a lot|bleeding badly|stroke|suicid/i

export function symptomLabel(id: string) {
  return SYMPTOMS.find((s) => s.id === id)?.label ?? id
}

function doctor(name: string, specialty: string): Doctor {
  return { name, specialty }
}

export const CLINICS: Clinic[] = [
  {
    id: 'wellspot-ikoyi',
    name: 'Wellspot Clinic Ikoyi',
    area: 'Ikoyi',
    address: '126 Awolowo Road, Ikoyi',
    distanceMin: 40,
    price: 15000,
    specialties: ['general', 'paediatrics', 'lab'],
    emergency: false,
    hours: 'Open until 6:00 pm',
    about: 'A quiet clinic for everyday care, lab tests and follow ups. Book ahead or walk in during opening hours.',
    services: ['General consultation', 'Lab tests', 'Vaccination', 'Antenatal check', 'Wound care'],
    doctors: [doctor('Dr. Adeola Balogun', 'General practice'), doctor('Dr. Ifeanyi Obi', 'Paediatrics'), doctor('Dr. Zainab Ahmed', 'Lab medicine')],
  },
  {
    id: 'paelon',
    name: 'Paelon Memorial Hospital',
    area: 'Victoria Island',
    address: '122 Ahmadu Bello Way, Victoria Island',
    distanceMin: 65,
    price: 25000,
    specialties: ['general', 'paediatrics', 'womens', 'emergency'],
    emergency: true,
    hours: 'Open 24 hours',
    about: 'A family hospital with paediatrics, maternity and a 24 hour emergency unit.',
    services: ['Emergency care', 'Paediatrics', 'Maternity', 'Ultrasound', 'Pharmacy'],
    doctors: [doctor('Dr. Maria Adeyemi', 'Family medicine'), doctor('Dr. Tunde Salako', 'Emergency medicine'), doctor("Dr. Ngozi Eze", "Women's health")],
  },
  {
    id: 'lagoon',
    name: 'Lagoon Hospital',
    area: 'Ikoyi',
    address: 'Bourdillon Road, Ikoyi',
    distanceMin: 55,
    price: 30000,
    specialties: ['general', 'emergency', 'maternity', 'imaging'],
    emergency: true,
    hours: 'Open 24 hours',
    about: 'A full service hospital with surgery, imaging and an emergency unit.',
    services: ['Emergency care', 'Surgery', 'CT and MRI', 'Cardiology', 'Pharmacy'],
    doctors: [doctor('Dr. Kunle Alabi', 'Internal medicine'), doctor('Dr. Ada Nwosu', 'Emergency medicine'), doctor('Dr. Femi Ogun', 'Cardiology')],
  },
  {
    id: 'rjolad',
    name: 'R-Jolad Hospital',
    area: 'Gbagada',
    address: '1 R-Jolad Close, Gbagada',
    distanceMin: 50,
    price: 18000,
    specialties: ['general', 'emergency', 'paediatrics'],
    emergency: true,
    hours: 'Open 24 hours',
    about: 'Emergency care, surgery and children wards, open day and night.',
    services: ['Emergency care', 'Surgery', 'Paediatrics', 'Lab tests'],
    doctors: [doctor('Dr. Seun Afolabi', 'Emergency medicine'), doctor('Dr. Halima Bello', 'Paediatrics')],
  },
  {
    id: 'maridav',
    name: 'Maridav Medical Centre',
    area: 'Lekki Phase 1',
    address: '8 Admiralty Way, Lekki Phase 1',
    distanceMin: 75,
    price: 12000,
    specialties: ['general', 'womens', 'dental'],
    emergency: false,
    hours: 'Open until 7:00 pm',
    about: "Primary care, women's health and dental in one quiet building.",
    services: ['General consultation', "Women's health", 'Dental care', 'Lab tests'],
    doctors: [doctor('Dr. Joy Ekanem', "Women's health"), doctor('Dr. Peter Nnachetta', 'General practice')],
  },
  {
    id: 'ashreek',
    name: 'Ashreek Hospital',
    area: 'Lekki',
    address: '26 Emmanuel Street, Lekki',
    distanceMin: 80,
    price: 10000,
    specialties: ['general', 'paediatrics'],
    emergency: false,
    hours: 'Open until 8:00 pm',
    about: 'Affordable consultations for children and adults with a same day lab.',
    services: ['General consultation', 'Paediatrics', 'Lab tests', 'Pharmacy'],
    doctors: [doctor('Dr. Chuka Anene', 'Paediatrics'), doctor('Dr. Bisi Ogunleye', 'General practice')],
  },
  {
    id: 'eko',
    name: 'Eko Hospital',
    area: 'Ilupeju',
    address: 'Ilupeju Bypass, Ilupeju',
    distanceMin: 60,
    price: 22000,
    specialties: ['general', 'emergency', 'maternity'],
    emergency: true,
    hours: 'Open 24 hours',
    about: 'A multi specialty hospital with maternity and emergency units.',
    services: ['Emergency care', 'Maternity', 'Surgery', 'Cardiology'],
    doctors: [doctor('Dr. Lanre Oshodi', 'General practice'), doctor('Dr. Amaka Obi', 'Obstetrics')],
  },
  {
    id: 'stives',
    name: 'St Ives Family Clinic',
    area: 'Lekki',
    address: '7b Wole Olateju Crescent, Lekki',
    distanceMin: 85,
    price: 20000,
    specialties: ['womens', 'paediatrics', 'maternity'],
    emergency: false,
    hours: 'Open until 6:00 pm',
    about: 'Antenatal, delivery and children care with warm private rooms.',
    services: ['Antenatal care', 'Delivery', 'Paediatrics', 'Ultrasound'],
    doctors: [doctor('Dr. Ijeoma Nwankwo', 'Obstetrics'), doctor('Dr. Dare Okunola', 'Paediatrics')],
  },
  {
    id: 'lasuth',
    name: 'LASUTH',
    area: 'Ikeja',
    address: 'Oba Akinjobi Way, Ikeja',
    distanceMin: 85,
    price: 6000,
    specialties: ['general', 'emergency', 'maternity', 'eye'],
    emergency: true,
    hours: 'Open 24 hours',
    about: 'The state teaching hospital. Low cost consultations across every specialty.',
    services: ['Emergency care', 'Eye clinic', 'Surgery', 'Maternity'],
    doctors: [doctor('Dr. Rasheed Ogundipe', 'General surgery'), doctor('Dr. Chioma Adibe', 'Eye care')],
  },
  {
    id: 'bridge-dental',
    name: 'Bridge Dental Studio',
    area: 'Victoria Island',
    address: '4A Akin Adesola Street, Victoria Island',
    distanceMin: 65,
    price: 20000,
    specialties: ['dental'],
    emergency: false,
    hours: 'Open until 5:00 pm',
    about: 'Cleanings, fillings and whitening with same day appointments.',
    services: ['Dental cleaning', 'Fillings', 'Whitening', 'Extractions'],
    doctors: [doctor('Dr. Tobi Lawal', 'Dental care')],
  },
]

export function clinicById(id: string) {
  return CLINICS.find((c) => c.id === id)
}

export interface ClinicVisit {
  id: string
  patient: string
  time: string
  type: string
  status: ApptStatus
}

export function seedClinicSchedule(): ClinicVisit[] {
  return [
    { id: 'cv1', patient: 'Efe Igho', time: '8:30 am', type: 'Wound dressing', status: 'completed' },
    { id: 'cv2', patient: 'Chinedu Okafor', time: '9:00 am', type: 'Malaria test', status: 'booked' },
    { id: 'cv3', patient: 'Amina Yusuf', time: '9:45 am', type: 'Antenatal check', status: 'checked_in' },
    { id: 'cv4', patient: 'Bola Adeleke', time: '11:30 am', type: 'Blood pressure follow up', status: 'booked' },
    { id: 'cv5', patient: 'Tayo Ajayi', time: '1:15 pm', type: 'Vaccination', status: 'booked' },
  ]
}

export function seedClinicRequests(): ClinicVisit[] {
  return [
    { id: 'cr1', patient: 'Uche Nwosu', time: '3:30 pm', type: 'General consultation', status: 'booked' },
  ]
}

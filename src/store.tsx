import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Appointment, CaseRecord, HealthDetails, Notif, Reminder, Session, Triage, TriageSummary, ApptStatus } from './data'
import type { Intake } from './sola'
import { addDays, isoDate } from './lib'

export interface Toast {
  id: number
  text: string
}

interface StoreValue {
  booted: boolean
  session: Session | null
  healthDetails: HealthDetails | null
  healthDetailsSeen: boolean
  healthPromptPending: boolean
  appointments: Appointment[]
  cases: CaseRecord[]
  reminders: Reminder[]
  notifications: Notif[]
  triage: Triage | null
  approvedSummary: TriageSummary | null
  intake: Intake
  rowStatus: Record<string, ApptStatus>
  toasts: Toast[]
  updateIntake: (patch: Partial<Intake>) => void
  clearIntake: () => void
  signUp: (name: string, email: string, phone: string) => void
  logInDemo: () => void
  enterClinicView: () => void
  updateProfile: (name: string, email: string, phone: string) => void
  signOut: () => void
  switchSide: () => void
  saveHealthDetails: (d: HealthDetails) => void
  skipHealthDetails: () => void
  clearHealthPrompt: () => void
  addAppointment: (a: Appointment) => void
  updateAppointment: (id: string, patch: Partial<Appointment>) => void
  addCase: (c: CaseRecord) => void
  setTriage: (t: Triage | null) => void
  approveSummary: (s: TriageSummary) => void
  bookKemiSlot: (summary: TriageSummary) => string
  setRowStatus: (id: string, status: ApptStatus) => void
  addReminder: (r: Reminder) => void
  toggleReminder: (id: string) => void
  deleteReminder: (id: string) => void
  markAllRead: () => void
  pushToast: (text: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

const KEY = 'wellspot_state_v3'

const KEMI: Session = { name: 'Kemi Balogun', email: 'kemi.balogun@example.com', phone: '0801 234 5678', side: 'patient' }
const KEMI_HEALTH: HealthDetails = { age: '31', sex: 'Female', location: 'Lekki, Lagos', conditions: [], allergies: [], medicines: [] }
const CLINIC_USER: Session = { name: 'Dr Tunde Bello', email: 'tunde.bello@lekki-family.ng', phone: '0802 345 6789', side: 'clinic' }

function seedAppointments(): Appointment[] {
  const past = isoDate(addDays(new Date(), -12))
  return [
    {
      id: 'kemi-430',
      clinicId: 'lekki-family',
      doctor: 'Dr Amaka Eze',
      date: isoDate(new Date()),
      time: '4:30 pm',
      reason: 'Fever and headache for 2 days',
      price: 15000,
      status: 'booked',
      reminder: false,
      createdAt: Date.now(),
    },
    {
      id: 'seed-past-1',
      clinicId: 'lekki-family',
      doctor: 'Dr Amaka Eze',
      date: past,
      time: '9:30 am',
      reason: 'Malaria test',
      price: 15000,
      status: 'completed',
      reminder: false,
      createdAt: Date.now(),
    },
  ]
}

function seedCases(): CaseRecord[] {
  const today = new Date()
  today.setHours(9, 5, 0, 0)
  const earlier = addDays(new Date(), -3)
  earlier.setHours(14, 0, 0, 0)
  return [
    {
      id: 'case-1',
      createdAt: today.getTime(),
      level: 'urgent',
      complaint: 'Fever and headache for 2 days',
      headline: 'This needs care today.',
      reason: 'Fever with a headache for 2 days needs a same day visit.',
      answers: ['38 to 39 degrees', 'Chills', 'No', '6 of 10'],
    },
    {
      id: 'case-2',
      createdAt: earlier.getTime(),
      level: 'self',
      complaint: 'Sore throat and runny nose for 3 days',
      headline: 'You can manage this at home.',
      reason: 'Rest and fluids should clear a sore throat and runny nose within three days.',
      answers: ['No', 'No', '4 of 10'],
    },
  ]
}

function seedReminders(): Reminder[] {
  return [
    { id: 'r1', title: 'Evening temperature check', time: '8:00 pm', repeat: 'Daily', on: true },
    { id: 'r2', title: 'Drink a glass of water', time: '2:00 pm', repeat: 'Daily', on: false },
  ]
}

function seedNotifications(): Notif[] {
  return [
    { id: 'n1', title: 'Visit today', body: 'Lekki Family Clinic at 4:30 pm.', time: 'Now', kind: 'visit', read: false },
    { id: 'n2', title: 'Test result ready', body: 'Malaria test from your last visit is ready.', time: 'Yesterday', kind: 'result', read: false },
    { id: 'n3', title: 'Reminder set', body: 'Evening temperature check at 8:00 pm.', time: 'Mon', kind: 'reminder', read: true },
  ]
}

interface Persisted {
  session: Session | null
  healthDetails: HealthDetails | null
  healthDetailsSeen: boolean
  appointments: Appointment[]
  cases: CaseRecord[]
  reminders: Reminder[]
  notifications: Notif[]
  approvedSummary: TriageSummary | null
  rowStatus: Record<string, ApptStatus>
}

function load(): Partial<Persisted> {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Partial<Persisted>
  } catch {
    return {}
  }
}

let toastSeq = 1

export function StoreProvider({ children, initialSession }: { children: ReactNode; initialSession?: Session | null }) {
  /* State initializes synchronously from saved data plus seeds, so the first render is already complete. */
  const [initial] = useState(load)
  const [booted] = useState(true)
  const [session, setSession] = useState<Session | null>(initialSession ?? initial.session ?? null)
  const [healthDetails, setHealthDetails] = useState<HealthDetails | null>(initial.healthDetails ?? null)
  const [healthDetailsSeen, setHealthDetailsSeen] = useState(initial.healthDetailsSeen ?? false)
  const [healthPromptPending, setHealthPromptPending] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>(initial.appointments ?? seedAppointments())
  const [cases, setCases] = useState<CaseRecord[]>(initial.cases ?? seedCases())
  const [reminders, setReminders] = useState<Reminder[]>(initial.reminders ?? seedReminders())
  const [notifications, setNotifications] = useState<Notif[]>(initial.notifications ?? seedNotifications())
  const [triage, setTriageState] = useState<Triage | null>(null)
  const [approvedSummary, setApprovedSummary] = useState<TriageSummary | null>(initial.approvedSummary ?? null)
  const [intake, setIntake] = useState<Intake>({ who: 'me', age: '', sex: '', text: '', zones: [], durationId: '' })
  const [rowStatus, setRowStatusState] = useState<Record<string, ApptStatus>>(initial.rowStatus ?? {})
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    if (!booted) return
    const payload: Persisted = { session, healthDetails, healthDetailsSeen, appointments, cases, reminders, notifications, approvedSummary, rowStatus }
    localStorage.setItem(KEY, JSON.stringify(payload))
  }, [booted, session, healthDetails, healthDetailsSeen, appointments, cases, reminders, notifications, approvedSummary, rowStatus])

  const pushToast = useCallback((text: string) => {
    const id = toastSeq++
    setToasts((t) => [...t, { id, text }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      booted,
      session,
      healthDetails,
      healthDetailsSeen,
      healthPromptPending,
      appointments,
      cases,
      reminders,
      notifications,
      triage,
      approvedSummary,
      intake,
      rowStatus,
      toasts,
      updateIntake: (patch) => setIntake((i) => ({ ...i, ...patch })),
      clearIntake: () => setIntake({ who: 'me', age: '', sex: '', text: '', zones: [], durationId: '' }),
      signUp: (name, email, phone) => {
        setSession({ name, email, phone, side: 'patient' })
        setHealthPromptPending(true)
      },
      logInDemo: () => {
        setSession(KEMI)
        setHealthDetails((h) => h ?? KEMI_HEALTH)
        setHealthDetailsSeen(true)
        setHealthPromptPending(false)
      },
      enterClinicView: () => {
        setSession(CLINIC_USER)
        setHealthPromptPending(false)
      },
      updateProfile: (name, email, phone) => {
        if (name) setSession((s) => (s ? { ...s, name } : s))
        if (email) setSession((s) => (s ? { ...s, email } : s))
        if (phone) setSession((s) => (s ? { ...s, phone } : s))
      },
      signOut: () => setSession(null),
      switchSide: () =>
        setSession((s) => {
          if (!s) return s
          return s.side === 'patient' ? CLINIC_USER : KEMI
        }),
      saveHealthDetails: (d) => {
        setHealthDetails(d)
        setHealthDetailsSeen(true)
        setHealthPromptPending(false)
      },
      skipHealthDetails: () => {
        setHealthDetailsSeen(true)
        setHealthPromptPending(false)
      },
      clearHealthPrompt: () => setHealthPromptPending(false),
      addAppointment: (a) => setAppointments((list) => [a, ...list]),
      updateAppointment: (id, patch) => setAppointments((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a))),
      addCase: (c) => setCases((list) => [c, ...list]),
      setTriage: (t) => setTriageState(t),
      approveSummary: (s) => setApprovedSummary(s),
      bookKemiSlot: (summary) => {
        const date = isoDate(new Date())
        const time = '4:30 pm'
        let id = 'kemi-430'
        setAppointments((list) => {
          const existing = list.find((a) => a.clinicId === 'lekki-family' && a.date === date && a.time === time)
          if (existing) {
            id = existing.id
            return list
          }
          return [
            {
              id,
              clinicId: 'lekki-family',
              doctor: 'Dr Amaka Eze',
              date,
              time,
              reason: summary.complaint || 'Fever and headache for 2 days',
              price: 15000,
              status: 'booked',
              reminder: false,
              createdAt: Date.now(),
            },
            ...list,
          ]
        })
        setApprovedSummary(summary)
        return id
      },
      setRowStatus: (id, status) => setRowStatusState((r) => ({ ...r, [id]: status })),
      addReminder: (r) => setReminders((list) => [r, ...list]),
      toggleReminder: (id) => setReminders((list) => list.map((r) => (r.id === id ? { ...r, on: !r.on } : r))),
      deleteReminder: (id) => setReminders((list) => list.filter((r) => r.id !== id)),
      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, read: true }))),
      pushToast,
    }),
    [booted, session, healthDetails, healthDetailsSeen, healthPromptPending, appointments, cases, reminders, notifications, triage, approvedSummary, rowStatus, toasts, pushToast],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useApp() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useApp must be used inside StoreProvider')
  return ctx
}

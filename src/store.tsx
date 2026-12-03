import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Appointment, CaseRecord, HealthDetails, Notif, Reminder, Session, Triage, TriageSummary, ApptStatus } from './data'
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
  rowStatus: Record<string, ApptStatus>
  toasts: Toast[]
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

const KEY = 'wellspot_state_v2'

const KEMI: Session = { name: 'Kemi Balogun', email: 'kemi.balogun@example.com', phone: '0801 234 5678', side: 'patient' }
const KEMI_HEALTH: HealthDetails = { age: '31', sex: 'Female', location: 'Lekki, Lagos', conditions: [], allergies: [], medicines: [] }
const CLINIC_USER: Session = { name: 'Dr Tunde Bello', email: 'tunde.bello@lekki-family.ng', phone: '0802 345 6789', side: 'clinic' }

function seedAppointments(): Appointment[] {
  const past = isoDate(addDays(new Date(), -12))
  return [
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [booted, setBooted] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [healthDetails, setHealthDetails] = useState<HealthDetails | null>(null)
  const [healthDetailsSeen, setHealthDetailsSeen] = useState(false)
  const [healthPromptPending, setHealthPromptPending] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [cases, setCases] = useState<CaseRecord[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [notifications, setNotifications] = useState<Notif[]>([])
  const [triage, setTriageState] = useState<Triage | null>(null)
  const [approvedSummary, setApprovedSummary] = useState<TriageSummary | null>(null)
  const [rowStatus, setRowStatusState] = useState<Record<string, ApptStatus>>({})
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const saved = load()
    if (saved.session) setSession(saved.session)
    if (saved.healthDetails) setHealthDetails(saved.healthDetails)
    if (saved.healthDetailsSeen) setHealthDetailsSeen(true)
    setAppointments(saved.appointments ?? seedAppointments())
    if (saved.cases) setCases(saved.cases)
    setReminders(saved.reminders ?? seedReminders())
    setNotifications(saved.notifications ?? seedNotifications())
    if (saved.approvedSummary) setApprovedSummary(saved.approvedSummary)
    if (saved.rowStatus) setRowStatusState(saved.rowStatus)
    setBooted(true)
  }, [])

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
      rowStatus,
      toasts,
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

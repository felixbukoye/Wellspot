import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Appointment, CaseRecord, HealthDetails, Notif, Reminder, Session, Triage, TriageSummary, ApptStatus } from './data'
import type { Intake } from './sola'
import { triageFromCase } from './sola'
import { addDays, isoDate } from './lib'

export interface Toast {
  id: number
  text: string
}

export interface BookingDraft {
  clinicId: string
  doctor: string
  date: string
  time: string
  price: number
  rescheduleId?: string
}

export interface BookingMeta {
  payment: 'paid' | 'at_clinic' | 'pending'
  notes?: string
  docs?: string[]
  shared?: boolean
  reason?: string
}

export interface Prefs {
  shareSummaries: boolean
  saveHistory: boolean
  apptReminders: boolean
  recheckReminders: boolean
  channels: string[]
}

const DEFAULT_PREFS: Prefs = { shareSummaries: true, saveHistory: true, apptReminders: true, recheckReminders: true, channels: ['SMS'] }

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
  booking: BookingDraft | null
  rowStatus: Record<string, ApptStatus>
  visitNotes: Record<string, string>
  prefs: Prefs
  toasts: Toast[]
  updateIntake: (patch: Partial<Intake>) => void
  clearIntake: () => void
  setBooking: (b: BookingDraft | null) => void
  bookKemiSlot: (summary: TriageSummary, meta?: BookingMeta) => string
  bookStandardSlot: (meta: BookingMeta) => string
  finalizeBooking: (meta: BookingMeta) => string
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
  deleteCase: (id: string) => void
  setTriage: (t: Triage | null) => void
  approveSummary: (s: TriageSummary) => void
  setRowStatus: (id: string, status: ApptStatus) => void
  setVisitNote: (id: string, text: string) => void
  setPrefs: (patch: Partial<Prefs>) => void
  deleteAllData: () => void
  addReminder: (r: Reminder) => void
  toggleReminder: (id: string) => void
  deleteReminder: (id: string) => void
  markAllRead: () => void
  pushToast: (text: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

const KEY = 'wellspot_state_v4'

const KEMI: Session = { name: 'Kemi Balogun', email: 'kemi.balogun@example.com', phone: '0801 234 5678', side: 'patient' }
const KEMI_HEALTH: HealthDetails = { age: '31', sex: 'Female', location: 'Lekki, Lagos', conditions: [], allergies: [], medicines: [] }
const CLINIC_USER: Session = { name: 'Dr Tunde Bello', email: 'tunde.bello@lekki-family.ng', phone: '0802 345 6789', side: 'clinic' }

function seedAppointments(): Appointment[] {
  const past1 = isoDate(addDays(new Date(), -12))
  const past2 = isoDate(addDays(new Date(), -40))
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
      payment: 'at_clinic',
      shared: true,
    },
    {
      id: 'seed-past-1',
      clinicId: 'lekki-family',
      doctor: 'Dr Amaka Eze',
      date: past1,
      time: '9:30 am',
      reason: 'Malaria test',
      price: 15000,
      status: 'completed',
      reminder: false,
      createdAt: Date.now(),
      payment: 'paid',
    },
    {
      id: 'seed-past-2',
      clinicId: 'ikoyi-medical',
      doctor: 'Dr Rita Okafor',
      date: past2,
      time: '11:00 am',
      reason: 'Annual check-up',
      price: 20000,
      status: 'completed',
      reminder: false,
      createdAt: Date.now(),
      payment: 'paid',
    },
  ]
}

function seedCases(): CaseRecord[] {
  const today = new Date()
  today.setHours(9, 5, 0, 0)
  const d3 = addDays(new Date(), -3)
  d3.setHours(14, 0, 0, 0)
  const d21 = addDays(new Date(), -21)
  d21.setHours(20, 15, 0, 0)
  const d35 = addDays(new Date(), -35)
  d35.setHours(10, 40, 0, 0)
  return [
    {
      id: 'case-1',
      createdAt: today.getTime(),
      level: 'urgent',
      complaint: 'Fever and headache for 2 days',
      headline: 'This needs care today.',
      reason: 'Fever with a headache for 2 days needs a same day visit.',
      answers: ['38 to 39 degrees', 'Chills', 'No', '7 of 10'],
    },
    {
      id: 'case-2',
      createdAt: d3.getTime(),
      level: 'self',
      complaint: 'Sore throat and runny nose for 3 days',
      headline: 'You can manage this at home.',
      reason: 'Rest and fluids should clear a sore throat and runny nose within three days.',
      answers: ['No', 'No', '4 of 10'],
    },
    {
      id: 'case-3',
      createdAt: d21.getTime(),
      level: 'emergency',
      complaint: 'Chest pain and shortness of breath',
      headline: 'Get emergency help now.',
      reason: 'Chest pain with shortness of breath can be a sign of something serious.',
      answers: ['Crushing pain', 'Sweating', 'Left arm', '10 of 10'],
    },
    {
      id: 'case-4',
      createdAt: d35.getTime(),
      level: 'soon',
      complaint: 'Ear pain for 4 days',
      headline: 'Book a visit in the next few days.',
      reason: 'Ear pain for 4 days should be checked within a few days.',
      answers: ['Getting worse', 'No discharge', '5 of 10'],
    },
  ]
}

function seedSummary(): TriageSummary {
  const t = triageFromCase(seedCases()[0])
  return { level: 'urgent', complaint: t.complaint, answers: t.answers, care: t.care, approvedAt: Date.now() }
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
  visitNotes: Record<string, string>
  prefs: Prefs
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
  const [approvedSummary, setApprovedSummary] = useState<TriageSummary | null>(initial.approvedSummary ?? seedSummary())
  const [intake, setIntake] = useState<Intake>({ who: 'me', age: '', sex: '', text: '', zones: [], durationId: '' })
  const [booking, setBooking] = useState<BookingDraft | null>(null)
  const [rowStatus, setRowStatusState] = useState<Record<string, ApptStatus>>(initial.rowStatus ?? {})
  const [visitNotes, setVisitNotes] = useState<Record<string, string>>(initial.visitNotes ?? {})
  const [prefs, setPrefsState] = useState<Prefs>(initial.prefs ?? DEFAULT_PREFS)
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    if (!booted) return
    const payload: Persisted = { session, healthDetails, healthDetailsSeen, appointments, cases, reminders, notifications, approvedSummary, rowStatus, visitNotes, prefs }
    localStorage.setItem(KEY, JSON.stringify(payload))
  }, [booted, session, healthDetails, healthDetailsSeen, appointments, cases, reminders, notifications, approvedSummary, rowStatus, visitNotes, prefs])

  const pushToast = useCallback((text: string) => {
    const id = toastSeq++
    setToasts((t) => [...t, { id, text }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])

  function bookKemiSlot(summary: TriageSummary, meta?: BookingMeta): string {
    const date = isoDate(new Date())
    const time = '4:30 pm'
    const payment = meta?.payment ?? 'at_clinic'
    const shared = meta?.shared ?? true
    const notes = meta?.notes
    const docs = meta?.docs
    let id = 'kemi-430'
    setAppointments((list) => {
      const existing = list.find((a) => a.clinicId === 'lekki-family' && a.date === date && a.time === time)
      if (existing) {
        id = existing.id
        return list.map((a) =>
          a.id === existing.id
            ? { ...a, reason: meta?.reason || summary.complaint || a.reason, payment, notes, docs, shared }
            : a,
        )
      }
      return [
        {
          id,
          clinicId: 'lekki-family',
          doctor: 'Dr Amaka Eze',
          date,
          time,
          reason: meta?.reason || summary.complaint || 'Fever and headache for 2 days',
          price: 15000,
          status: 'booked',
          reminder: false,
          createdAt: Date.now(),
          payment,
          notes,
          docs,
          shared,
        },
        ...list,
      ]
    })
    setApprovedSummary(summary)
    return id
  }

  function bookStandardSlot(meta: BookingMeta): string {
    const b = booking
    const id = Math.random().toString(36).slice(2, 10)
    if (b) {
      setAppointments((list) => [
        {
          id,
          clinicId: b.clinicId,
          doctor: b.doctor,
          date: b.date,
          time: b.time,
          reason: meta.reason || 'New problem',
          price: b.price,
          status: 'booked',
          reminder: false,
          createdAt: Date.now(),
          payment: meta.payment,
          notes: meta.notes,
          docs: meta.docs,
          shared: false,
        },
        ...list,
      ])
    }
    return id
  }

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
      booking,
      rowStatus,
      visitNotes,
      prefs,
      toasts,
      updateIntake: (patch) => setIntake((i) => ({ ...i, ...patch })),
      clearIntake: () => setIntake({ who: 'me', age: '', sex: '', text: '', zones: [], durationId: '' }),
      setBooking,
      bookKemiSlot,
      bookStandardSlot,
      finalizeBooking: (meta) => {
        const b = booking
        const isKemiSlot = Boolean(
          b && triage && triage.level !== 'unsure' && b.clinicId === 'lekki-family' && b.date === isoDate(new Date()) && b.time === '4:30 pm',
        )
        if (isKemiSlot && triage) {
          return bookKemiSlot(
            {
              level: triage.level as 'urgent' | 'soon' | 'self' | 'emergency',
              complaint: meta.reason || triage.complaint,
              answers: triage.answers,
              care: triage.care,
              approvedAt: Date.now(),
            },
            meta,
          )
        }
        return bookStandardSlot(meta)
      },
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
      deleteCase: (id) => setCases((list) => list.filter((c) => c.id !== id)),
      setTriage: (t) => setTriageState(t),
      approveSummary: (s) => setApprovedSummary(s),
      setRowStatus: (id, status) => setRowStatusState((r) => ({ ...r, [id]: status })),
      setVisitNote: (id, text) => setVisitNotes((n) => ({ ...n, [id]: text })),
      setPrefs: (patch) => setPrefsState((p) => ({ ...p, ...patch })),
      deleteAllData: () => {
        setAppointments([])
        setCases([])
        setReminders([])
        setNotifications([])
        setHealthDetails(null)
        setHealthDetailsSeen(true)
        setApprovedSummary(null)
        setTriageState(null)
      },
      addReminder: (r) => setReminders((list) => [r, ...list]),
      toggleReminder: (id) => setReminders((list) => list.map((r) => (r.id === id ? { ...r, on: !r.on } : r))),
      deleteReminder: (id) => setReminders((list) => list.filter((r) => r.id !== id)),
      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, read: true }))),
      pushToast,
    }),
    [booted, session, healthDetails, healthDetailsSeen, healthPromptPending, appointments, cases, reminders, notifications, triage, approvedSummary, intake, booking, rowStatus, visitNotes, prefs, toasts, pushToast],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useApp() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useApp must be used inside StoreProvider')
  return ctx
}

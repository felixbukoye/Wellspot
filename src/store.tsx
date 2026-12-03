import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Appointment, CaseRecord, Notif, Reminder, Session, Triage } from './data'
import { seedClinicRequests, seedClinicSchedule, type ClinicVisit } from './data'
import { addDays, isoDate } from './lib'

export interface Toast {
  id: number
  text: string
}

interface StoreValue {
  booted: boolean
  session: Session | null
  consent: 'unset' | 'accepted' | 'declined'
  appointments: Appointment[]
  cases: CaseRecord[]
  reminders: Reminder[]
  notifications: Notif[]
  clinicSchedule: ClinicVisit[]
  clinicRequests: ClinicVisit[]
  triage: Triage | null
  recommendIds: string[]
  toasts: Toast[]
  signUp: (name: string, email: string, phone: string) => void
  updateProfile: (name: string, email: string, phone: string) => void
  signOut: () => void
  switchSide: () => void
  setConsent: (v: 'accepted' | 'declined') => void
  addAppointment: (a: Appointment) => void
  updateAppointment: (id: string, patch: Partial<Appointment>) => void
  addCase: (c: CaseRecord) => void
  setTriage: (t: Triage | null) => void
  setRecommendIds: (ids: string[]) => void
  addReminder: (r: Reminder) => void
  toggleReminder: (id: string) => void
  deleteReminder: (id: string) => void
  markAllRead: () => void
  saveClinicVisit: (v: ClinicVisit) => void
  updateClinicVisit: (id: string, patch: Partial<ClinicVisit>) => void
  acceptRequest: (id: string) => void
  declineRequest: (id: string) => void
  pushToast: (text: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

const KEY = 'wellspot_state_v1'

function seedAppointments(): Appointment[] {
  const now = new Date()
  const mk = (offset: number, clinicId: string, doctor: string, time: string, reason: string, price: number, status: Appointment['status'], reminder = false): Appointment => ({
    id: `seed-${offset}-${clinicId}`,
    clinicId,
    doctor,
    date: isoDate(addDays(now, offset)),
    time,
    reason,
    price,
    status,
    reminder,
    createdAt: Date.now(),
  })
  return [
    mk(1, 'wellspot-ikoyi', 'Dr. Adeola Balogun', '11:00 am', 'General checkup', 15000, 'booked', true),
    mk(2, 'paelon', 'Dr. Maria Adeyemi', '9:30 am', 'Blood pressure follow up', 25000, 'booked', false),
    mk(5, 'ashreek', 'Dr. Chuka Anene', '2:00 pm', 'Ear pain, right side', 10000, 'booked', false),
    mk(-12, 'wellspot-ikoyi', 'Dr. Adeola Balogun', '10:30 am', 'Malaria test', 15000, 'completed'),
    mk(-25, 'rjolad', 'Dr. Seun Afolabi', '3:00 pm', 'X ray after a fall', 18000, 'no_show'),
    mk(-40, 'paelon', 'Dr. Maria Adeyemi', '12:00 pm', 'First consultation', 25000, 'cancelled'),
  ]
}

function seedReminders(): Reminder[] {
  return [
    { id: 'r1', title: 'Take malaria medication', time: '8:00 pm', repeat: 'Daily', on: true },
    { id: 'r2', title: 'Drink a glass of water', time: '2:00 pm', repeat: 'Daily', on: false },
  ]
}

function seedNotifications(): Notif[] {
  return [
    { id: 'n1', title: 'Visit tomorrow', body: 'Wellspot Clinic Ikoyi at 11:00 am.', time: '9:20 am', kind: 'visit', read: false },
    { id: 'n2', title: 'Test result ready', body: 'Malaria test from 21 Nov is ready.', time: 'Yesterday', kind: 'result', read: false },
    { id: 'n3', title: 'Reminder set', body: 'Take malaria medication at 8:00 pm.', time: 'Mon', kind: 'reminder', read: true },
  ]
}

interface Persisted {
  session: Session | null
  consent: 'unset' | 'accepted' | 'declined'
  appointments: Appointment[]
  cases: CaseRecord[]
  reminders: Reminder[]
  notifications: Notif[]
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
  const [consent, setConsentState] = useState<'unset' | 'accepted' | 'declined'>('unset')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [cases, setCases] = useState<CaseRecord[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [notifications, setNotifications] = useState<Notif[]>([])
  const [clinicSchedule, setClinicSchedule] = useState<ClinicVisit[]>(seedClinicSchedule)
  const [clinicRequests, setClinicRequests] = useState<ClinicVisit[]>(seedClinicRequests)
  const [triage, setTriageState] = useState<Triage | null>(null)
  const [recommendIds, setRecommendIds] = useState<string[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const saved = load()
    if (saved.session) setSession(saved.session)
    if (saved.consent) setConsentState(saved.consent)
    if (saved.appointments) setAppointments(saved.appointments)
    else setAppointments(seedAppointments())
    if (saved.cases) setCases(saved.cases)
    if (saved.reminders) setReminders(saved.reminders)
    else setReminders(seedReminders())
    if (saved.notifications) setNotifications(saved.notifications)
    else setNotifications(seedNotifications())
    setBooted(true)
  }, [])

  useEffect(() => {
    if (!booted) return
    const payload: Persisted = { session, consent, appointments, cases, reminders, notifications }
    if (consent === 'accepted') localStorage.setItem(KEY, JSON.stringify(payload))
    else if (consent === 'declined') localStorage.removeItem(KEY)
  }, [booted, session, consent, appointments, cases, reminders, notifications])

  const pushToast = useCallback((text: string) => {
    const id = toastSeq++
    setToasts((t) => [...t, { id, text }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      booted,
      session,
      consent,
      appointments,
      cases,
      reminders,
      notifications,
      clinicSchedule,
      clinicRequests,
      triage,
      recommendIds,
      toasts,
      signUp: (name, email, phone) => {
        setSession({ name, email, phone, side: 'patient' })
        setConsentState('unset')
      },
      updateProfile: (name, email, phone) => {
        if (name) setSession((s) => (s ? { ...s, name } : s))
        if (email) setSession((s) => (s ? { ...s, email } : s))
        if (phone) setSession((s) => (s ? { ...s, phone } : s))
      },
      signOut: () => setSession(null),
      switchSide: () =>
        setSession((s) => (s ? { ...s, side: s.side === 'patient' ? 'clinic' : 'patient' } : s)),
      setConsent: (v) => setConsentState(v),
      addAppointment: (a) => setAppointments((list) => [a, ...list]),
      updateAppointment: (id, patch) =>
        setAppointments((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a))),
      addCase: (c) => setCases((list) => [c, ...list]),
      setTriage: (t) => setTriageState(t),
      setRecommendIds: (ids) => setRecommendIds(ids),
      addReminder: (r) => setReminders((list) => [r, ...list]),
      toggleReminder: (id) => setReminders((list) => list.map((r) => (r.id === id ? { ...r, on: !r.on } : r))),
      deleteReminder: (id) => setReminders((list) => list.filter((r) => r.id !== id)),
      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, read: true }))),
      saveClinicVisit: (v) => setClinicSchedule((list) => [...list, v]),
      updateClinicVisit: (id, patch) =>
        setClinicSchedule((list) => list.map((v) => (v.id === id ? { ...v, ...patch } : v))),
      acceptRequest: (id) => {
        const req = clinicRequests.find((r) => r.id === id)
        if (!req) return
        setClinicRequests((list) => list.filter((r) => r.id !== id))
        setClinicSchedule((list) => [...list, { ...req, id: `${req.id}-accepted` }])
      },
      declineRequest: (id) => setClinicRequests((list) => list.filter((r) => r.id !== id)),
      pushToast,
    }),
    [booted, session, consent, appointments, cases, reminders, notifications, clinicSchedule, clinicRequests, triage, recommendIds, toasts, pushToast],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useApp() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useApp must be used inside StoreProvider')
  return ctx
}

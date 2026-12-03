import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlarmClock,
  ArrowLeftRight,
  Bell,
  Building2,
  CalendarDays,
  CalendarRange,
  CheckCheck,
  CloudOff,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  Stethoscope,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { useApp } from './store'
import { Logo, SidePanel as Sheet, Toasts, SPRING, Input, greeting, todayLong, useMediaQuery } from './ui'
import { cn } from './lib'
import type { Notif } from './data'

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

/* TopBar: desktop patient, 72px white bar */
export function TopBar({ onBell, onAvatar, unread }: { onBell: () => void; onAvatar: () => void; unread: number }) {
  const { session } = useApp()
  if (!session) return null
  return (
    <header className="hidden md:block sticky top-0 z-30 bg-surface">
      <div className="mx-auto w-full max-w-[1120px] h-[72px] flex items-center gap-4 px-8">
        <Link to="/app" aria-label="Wellspot home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 ml-4" aria-label="Primary">
          {PATIENT_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                cn(
                  'h-10 px-4 rounded-full label inline-flex items-center transition-colors',
                  isActive ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600 hover:text-ink-900 hover:bg-indigo-50',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 ml-auto">
          <button type="button" className="icon-btn relative" onClick={onBell} aria-label="Notifications">
            <Bell size={20} strokeWidth={1.75} />
            {unread > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-600" />}
          </button>
          <AvatarButton name={session.name} onClick={onAvatar} />
        </div>
      </div>
    </header>
  )
}

/* FloatingNav: mobile pill dock */
export function FloatingNav({ items }: { items: { to: string; label: string; icon: LucideIcon; fill?: boolean; end?: boolean }[] }) {
  return (
    <nav
      className="md:hidden fixed bottom-4 left-4 right-4 z-40 h-16 rounded-full bg-white/[0.92] backdrop-blur shadow-e3 flex items-center justify-around px-2"
      aria-label="Primary"
    >
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.end} className="relative flex items-center h-11 px-3.5 rounded-full" aria-label={it.label}>
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="fnav-pill"
                  className="absolute inset-0 rounded-full bg-indigo-100"
                  transition={SPRING}
                  aria-hidden
                />
              )}
              <span className={cn('relative flex items-center gap-1.5 caption font-medium', isActive ? 'text-indigo-900' : 'text-ink-500')}>
                <it.icon size={20} strokeWidth={1.75} fill={isActive && it.fill ? 'currentColor' : 'none'} />
                {isActive && <span>{it.label}</span>}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

/* ClinicSidebar: desktop clinic, 240px */
export function ClinicSidebar({ onAvatar }: { onAvatar: () => void }) {
  const { session } = useApp()
  if (!session) return null
  return (
    <aside className="hidden md:flex flex-col w-60 bg-surface sticky top-0 h-dvh p-4 flex-none">
      <Link to="/clinic" className="px-2 mt-1" aria-label="Wellspot clinic home">
        <Logo />
      </Link>
      <nav className="flex flex-col gap-1 mt-8" aria-label="Clinic">
        {CLINIC_LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              cn(
                'h-11 px-3 rounded-full label inline-flex items-center gap-3 transition-colors',
                isActive ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600 hover:text-ink-900 hover:bg-indigo-50',
              )
            }
          >
            <l.icon size={18} strokeWidth={1.75} />
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-1 pb-1">
        <button
          type="button"
          onClick={onAvatar}
          className="flex items-center gap-3 w-full h-11 rounded-full hover:bg-indigo-50 px-2 transition-colors"
          aria-label="Account menu"
        >
          <span className="w-9 h-9 rounded-full bg-indigo-100 grid place-items-center caption font-semibold text-indigo-900 flex-none">
            {initials(session.name)}
          </span>
          <span className="label truncate">{session.name}</span>
        </button>
      </div>
    </aside>
  )
}

function AvatarButton({ name, onClick, light = false }: { name: string; onClick: () => void; light?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Account menu"
      className={cn('w-11 h-11 rounded-full grid place-items-center label font-semibold flex-none', light ? 'glass text-white' : 'bg-indigo-100 text-indigo-900')}
    >
      {initials(name)}
    </button>
  )
}

function MenuItem({ icon: Icon, label, onClick, danger }: { icon: LucideIcon; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'w-full h-11 px-3 rounded-2xl flex items-center gap-3 label transition-colors',
        danger ? 'text-danger-ink hover:bg-danger-tint' : 'text-ink-900 hover:bg-indigo-50',
      )}
    >
      <Icon size={18} strokeWidth={1.75} className="flex-none" />
      {label}
    </button>
  )
}

/* AvatarMenu: popover on desktop, sheet on mobile */
function AvatarMenu({ open, onClose, onProfile }: { open: boolean; onClose: () => void; onProfile: () => void }) {
  const { session, signOut, switchSide, pushToast } = useApp()
  const desktop = useMediaQuery('(min-width: 768px)')
  if (!session || !open) return null
  const content = (
    <>
      <div className="flex items-center gap-3 px-3 py-3">
        <span className="w-11 h-11 rounded-full bg-indigo-100 grid place-items-center label font-semibold text-indigo-900 flex-none">{initials(session.name)}</span>
        <div className="min-w-0">
          <p className="label truncate">{session.name}</p>
          <p className="caption text-ink-500 truncate">{session.email}</p>
        </div>
      </div>
      <div className="h-px bg-line my-1" />
      <MenuItem
        icon={ArrowLeftRight}
        label={session.side === 'patient' ? 'Switch to clinic view' : 'Switch to patient view'}
        onClick={() => {
          switchSide()
          onClose()
        }}
      />
      <MenuItem
        icon={Settings}
        label="Profile and settings"
        onClick={() => {
          onClose()
          onProfile()
        }}
      />
      <MenuItem
        icon={LogOut}
        label="Sign out"
        danger
        onClick={() => {
          signOut()
          onClose()
          pushToast('Signed out')
        }}
      />
    </>
  )
  if (!desktop) {
    return (
      <Sheet open={open} onClose={onClose} title="Account">
        {content}
      </Sheet>
    )
  }
  return (
    <div className={cn('fixed z-50 w-72 bg-surface rounded-modal shadow-e2 p-2 anim-pop', session.side === 'patient' ? 'top-[76px] right-8' : 'left-[248px] bottom-16')} role="menu" aria-label="Account menu">
      {content}
    </div>
  )
}

function NotificationsBody() {
  const { notifications, markAllRead } = useApp()
  const icons: Record<Notif['kind'], LucideIcon> = { visit: CalendarDays, result: FileText, reminder: AlarmClock }
  const allRead = notifications.every((n) => n.read)
  return (
    <div>
      <div className="flex flex-col gap-1">
        {notifications.map((n) => {
          const Icon = icons[n.kind]
          return (
            <div key={n.id} className={cn('flex gap-3 p-3 rounded-2xl', !n.read && 'bg-indigo-50')}>
              <span className="w-10 h-10 rounded-full bg-indigo-100 grid place-items-center text-indigo-600 flex-none">
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="label">{n.title}</p>
                  <span className="caption text-ink-500 tnum flex-none">{n.time}</span>
                </div>
                <p className="caption text-ink-600 mt-0.5">{n.body}</p>
              </div>
            </div>
          )
        })}
      </div>
      <button type="button" className="btn btn-secondary w-full mt-5" onClick={markAllRead} disabled={allRead}>
        <CheckCheck size={18} strokeWidth={1.75} />
        Mark all as read
      </button>
    </div>
  )
}

function ConsentSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setConsent } = useApp()
  const rows = [
    { icon: ShieldCheck, text: 'Saved in this browser only' },
    { icon: CloudOff, text: 'Nothing is sent to a server' },
    { icon: Trash2, text: 'Delete your data any time' },
  ]
  return (
    <Sheet open={open} onClose={onClose} title="Your data, your call.">
      <p className="body text-ink-600">Wellspot keeps your symptom answers, visits and reminders in this browser.</p>
      <div className="flex flex-col gap-3 mt-4">
        {rows.map((r) => (
          <div key={r.text} className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 flex-none">
              <r.icon size={18} strokeWidth={1.75} />
            </span>
            <span className="body">{r.text}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-primary w-full mt-6"
        onClick={() => {
          setConsent('accepted')
          onClose()
        }}
      >
        Accept
      </button>
      <button
        type="button"
        className="btn btn-ghost w-full mt-2"
        onClick={() => {
          setConsent('declined')
          onClose()
        }}
      >
        Decline
      </button>
    </Sheet>
  )
}

function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { session, consent, updateProfile, signOut, switchSide, pushToast, setConsent } = useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [consentOpen, setConsentOpen] = useState(false)

  useEffect(() => {
    if (open && session) {
      setName(session.name)
      setEmail(session.email)
      setPhone(session.phone)
    }
  }, [open, session])

  if (!session || !open) return null
  const consentLabel = consent === 'accepted' ? 'On' : consent === 'declined' ? 'Off' : 'Not set'

  return (
    <>
      <Sheet open={open} onClose={onClose} title="Profile and settings">
        <div className="flex flex-col gap-4">
          <Input label="Name" id="pf-name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" id="pf-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Phone" id="pf-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <div className="flex items-center justify-between card p-4">
            <div>
              <p className="label">Data saving</p>
              <p className="caption text-ink-500 mt-0.5">{consentLabel}</p>
            </div>
            <button type="button" className="btn btn-compact btn-secondary" onClick={() => setConsentOpen(true)}>
              Change
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={() => {
              updateProfile(name.trim(), email.trim(), phone.trim())
              pushToast('Profile saved')
              onClose()
            }}
          >
            Save changes
          </button>
          <button
            type="button"
            className="btn btn-secondary w-full"
            onClick={() => {
              switchSide()
              onClose()
            }}
          >
            <ArrowLeftRight size={18} strokeWidth={1.75} />
            {session.side === 'patient' ? 'Switch to clinic view' : 'Switch to patient view'}
          </button>
          <button
            type="button"
            className="btn btn-destructive w-full"
            onClick={() => {
              signOut()
              onClose()
              pushToast('Signed out')
            }}
          >
            Sign out
          </button>
        </div>
      </Sheet>
      <ConsentSheet open={consentOpen} onClose={() => setConsentOpen(false)} />
    </>
  )
}

const PATIENT_LINKS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/check', label: 'Check symptoms', icon: Stethoscope },
  { to: '/app/care', label: 'Find care', icon: MapPin },
  { to: '/app/appointments', label: 'My appointments', icon: CalendarDays },
]

const MOBILE_PATIENT_ITEMS = [
  { to: '/app', label: 'Home', icon: Home, fill: true, end: true },
  { to: '/app/check', label: 'Check', icon: Stethoscope },
  { to: '/app/care', label: 'Care', icon: MapPin, fill: true },
  { to: '/app/appointments', label: 'Visits', icon: CalendarDays, fill: true },
]

const CLINIC_LINKS = [
  { to: '/clinic', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/clinic/schedule', label: 'Schedule', icon: CalendarRange },
  { to: '/clinic/profile', label: 'Clinic profile', icon: Building2 },
]

function MobileHeader({ onBell, onAvatar, unread }: { onBell?: () => void; onAvatar: () => void; unread?: number }) {
  const { session } = useApp()
  if (!session) return null
  return (
    <div className="grad md:hidden px-4 pt-4 pb-14">
      <div className="flex items-center gap-3">
        <AvatarButton name={session.name} onClick={onAvatar} light />
        <div className="flex-1 min-w-0">
          <p className="caption text-white">{greeting()},</p>
          <p className="h3 text-white truncate">{session.name.split(' ')[0]}</p>
        </div>
        {onBell && (
          <button
            type="button"
            onClick={onBell}
            aria-label="Notifications"
            className="w-11 h-11 rounded-full glass grid place-items-center text-white relative flex-none"
          >
            <Bell size={20} strokeWidth={1.75} />
            {unread ? <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white" /> : null}
          </button>
        )}
      </div>
      <p className="caption text-white mt-4">{todayLong()}</p>
    </div>
  )
}

export function PatientShell() {
  const { session, booted, notifications, consent } = useApp()
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [consentOpen, setConsentOpen] = useState(false)
  const unread = notifications.filter((n) => !n.read).length

  useEffect(() => {
    if (booted && session && consent === 'unset') setConsentOpen(true)
  }, [booted, session, consent])

  if (!booted) return <div className="min-h-dvh bg-canvas" />
  if (!session) return <Navigate to="/" replace />
  if (session.side !== 'patient') return <Navigate to="/clinic" replace />

  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar onBell={() => setBellOpen(true)} onAvatar={() => setAvatarOpen(true)} unread={unread} />
      <MobileHeader onBell={() => setBellOpen(true)} onAvatar={() => setAvatarOpen(true)} unread={unread} />
      <main className="relative z-10 -mt-10 md:mt-0 rounded-t-[32px] md:rounded-none bg-surface md:bg-canvas px-4 md:px-8 pt-5 md:pt-8 pb-32 md:pb-16 min-h-[60dvh]">
        <div className="mx-auto w-full max-w-[1120px]">
          <Outlet />
        </div>
      </main>
      <FloatingNav items={MOBILE_PATIENT_ITEMS} />
      <AvatarMenu open={avatarOpen} onClose={() => setAvatarOpen(false)} onProfile={() => setProfileOpen(true)} />
      <Sheet open={bellOpen} onClose={() => setBellOpen(false)} title="Notifications">
        <NotificationsBody />
      </Sheet>
      <ProfileSheet open={profileOpen} onClose={() => setProfileOpen(false)} />
      <ConsentSheet open={consentOpen} onClose={() => setConsentOpen(false)} />
      <Toasts />
    </div>
  )
}

export function ClinicShell() {
  const { session, booted, switchSide } = useApp()
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const desktop = useMediaQuery('(min-width: 768px)')

  if (!booted) return <div className="min-h-dvh bg-canvas" />
  if (!session) return <Navigate to="/" replace />
  if (session.side !== 'clinic') return <Navigate to="/app" replace />

  if (!desktop) {
    return (
      <div className="min-h-dvh bg-canvas grid place-items-center px-4">
        <div className="card p-8 max-w-[380px] w-full text-center">
          <span className="w-14 h-14 rounded-card bg-indigo-100 grid place-items-center text-indigo-400 mx-auto" aria-hidden>
            <Building2 size={28} strokeWidth={1.75} />
          </span>
          <h1 className="h2 mt-4">Clinic view needs a wider screen.</h1>
          <p className="body text-ink-600 mt-2">Open Wellspot on a laptop, or use the patient view on this device.</p>
          <button type="button" className="btn btn-primary w-full mt-6" onClick={switchSide}>
            Switch to patient view
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-canvas md:flex">
      <ClinicSidebar onAvatar={() => setAvatarOpen(true)} />
      <main className="flex-1 bg-canvas px-8 pt-8 pb-16 min-h-dvh">
        <div className="mx-auto w-full max-w-[1120px]">
          <Outlet />
        </div>
      </main>
      <AvatarMenu open={avatarOpen} onClose={() => setAvatarOpen(false)} onProfile={() => setProfileOpen(true)} />
      <ProfileSheet open={profileOpen} onClose={() => setProfileOpen(false)} />
      <Toasts />
    </div>
  )
}

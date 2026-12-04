import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowLeftRight, ChevronRight, LogOut, X } from 'lucide-react'
import { useApp } from '../store'
import { Modal, Switch } from '../ui'
import { cn } from '../lib'
import type { HealthDetails } from '../data'

const SECTIONS = [
  { id: 'personal', label: 'Personal' },
  { id: 'health', label: 'Health profile' },
  { id: 'privacy', label: 'Privacy and AI' },
  { id: 'notifications', label: 'Notifications' },
] as const

type SectionId = (typeof SECTIONS)[number]['id']

function AccountCard() {
  const { session, switchSide, signOut } = useApp()
  if (!session) return null
  return (
    <section className="card p-2" aria-label="Account">
      <p className="caption text-ink-500 px-3 pt-2 pb-1">Account</p>
      <button type="button" className="w-full h-12 px-3 rounded-full label inline-flex items-center gap-3 text-ink-900 hover:bg-indigo-50 transition-colors" onClick={switchSide}>
        <ArrowLeftRight size={18} strokeWidth={1.75} className="text-indigo-600 flex-none" aria-hidden />
        Switch to clinic view
      </button>
      <button type="button" className="w-full h-12 px-3 rounded-full label inline-flex items-center gap-3 text-danger-ink hover:bg-danger-tint transition-colors" onClick={signOut}>
        <LogOut size={18} strokeWidth={1.75} className="flex-none" aria-hidden />
        Sign out
      </button>
    </section>
  )
}

export function ProfileSettings() {
  const { section } = useParams()
  const active: SectionId = SECTIONS.some((s) => s.id === section) ? (section as SectionId) : 'personal'

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <Link to={section ? '/app/profile' : '/app'} className="icon-btn md:hidden flex-none" aria-label={section ? 'Back to settings list' : 'Back to home'}>
          <ArrowLeft size={20} strokeWidth={1.75} />
        </Link>
        <h1 className="h1">Profile and settings</h1>
      </div>

      <div className="grid md:grid-cols-[280px_1fr] gap-5 md:gap-8 items-start">
        {/* Section list with account actions: first screen on mobile, left column on desktop */}
        <div className={cn('flex flex-col gap-4', section && 'hidden md:flex')}>
          <nav aria-label="Settings sections" className="flex flex-col gap-1">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                to={s.id === 'personal' ? '/app/profile' : `/app/profile/${s.id}`}
                aria-current={active === s.id ? 'page' : undefined}
                className={cn(
                  'h-12 px-4 rounded-full label inline-flex items-center justify-between gap-3 transition-colors',
                  active === s.id ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600 hover:text-ink-900 hover:bg-indigo-50',
                )}
              >
                {s.label}
                <ChevronRight size={16} strokeWidth={1.75} className="md:hidden text-ink-500" aria-hidden />
              </Link>
            ))}
          </nav>
          <AccountCard />
        </div>

        {/* Section content: hidden on mobile until a section is opened */}
        <div className={cn('min-w-0', !section && 'hidden md:block')}>
          {active === 'personal' && <PersonalSection />}
          {active === 'health' && <HealthSection />}
          {active === 'privacy' && <PrivacySection />}
          {active === 'notifications' && <NotificationsSection />}
        </div>
      </div>
    </div>
  )
}

function PersonalSection() {
  const { session, updateProfile, pushToast } = useApp()
  const [name, setName] = useState(session?.name ?? '')
  const [phone, setPhone] = useState(session?.phone ?? '')
  const [email, setEmail] = useState(session?.email ?? '')

  return (
    <section className="card p-5 md:p-6" aria-label="Personal">
      <h2 className="h3">Personal</h2>
      <div className="flex flex-col gap-4 mt-4 max-w-[480px]">
        <div>
          <label className="label block mb-2" htmlFor="ps-name">
            Name
          </label>
          <input id="ps-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label block mb-2" htmlFor="ps-phone">
            Phone
          </label>
          <input id="ps-phone" className="input tnum" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div>
          <label className="label block mb-2" htmlFor="ps-email">
            Email
          </label>
          <input id="ps-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              updateProfile(name.trim(), email.trim(), phone.trim())
              pushToast('Profile saved')
            }}
          >
            Save
          </button>
        </div>
      </div>
    </section>
  )
}

function ChipInput({
  label,
  values,
  placeholder,
  onAdd,
  onRemove,
}: {
  label: string
  values: string[]
  placeholder: string
  onAdd: (v: string) => void
  onRemove: (v: string) => void
}) {
  const [text, setText] = useState('')
  return (
    <div>
      <span className="label block mb-2">{label}</span>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {values.map((v) => (
            <span key={v} className="chip chip-selected">
              {v}
              <button type="button" aria-label={`Remove ${v}`} className="flex items-center" onClick={() => onRemove(v)}>
                <X size={14} strokeWidth={2} aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        className="input"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            const v = text.trim()
            if (v && !values.includes(v)) onAdd(v)
            setText('')
          }
        }}
      />
    </div>
  )
}

function HealthSection() {
  const { healthDetails, saveHealthDetails } = useApp()
  const base: HealthDetails = healthDetails ?? { age: '', sex: '', location: '', conditions: [], allergies: [], medicines: [] }

  function update(patch: Partial<HealthDetails>) {
    saveHealthDetails({ ...base, ...patch })
  }

  return (
    <section className="card p-5 md:p-6" aria-label="Health profile">
      <h2 className="h3">Health profile</h2>
      <div className="flex flex-col gap-5 mt-4 max-w-[480px]">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label block mb-2" htmlFor="ps-age">
              Age
            </label>
            <input id="ps-age" className="input tnum" inputMode="numeric" value={base.age} onChange={(e) => update({ age: e.target.value.replace(/\D/g, '').slice(0, 3) })} />
          </div>
          <div>
            <label className="label block mb-2" htmlFor="ps-sex">
              Sex
            </label>
            <select id="ps-sex" className="input" value={base.sex} onChange={(e) => update({ sex: e.target.value as HealthDetails['sex'] })}>
              <option value="">Select</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label block mb-2" htmlFor="ps-location">
            Location
          </label>
          <input id="ps-location" className="input" value={base.location} onChange={(e) => update({ location: e.target.value })} placeholder="Area, city" />
        </div>
        <ChipInput
          label="Conditions"
          values={base.conditions}
          placeholder="Type a condition and press Enter"
          onAdd={(v) => update({ conditions: [...base.conditions, v] })}
          onRemove={(v) => update({ conditions: base.conditions.filter((x) => x !== v) })}
        />
        <ChipInput
          label="Allergies"
          values={base.allergies}
          placeholder="Type an allergy and press Enter"
          onAdd={(v) => update({ allergies: [...base.allergies, v] })}
          onRemove={(v) => update({ allergies: base.allergies.filter((x) => x !== v) })}
        />
        <ChipInput
          label="Medicines"
          values={base.medicines}
          placeholder="Type a medicine and press Enter"
          onAdd={(v) => update({ medicines: [...base.medicines, v] })}
          onRemove={(v) => update({ medicines: base.medicines.filter((x) => x !== v) })}
        />
        <p className="caption text-ink-500">Changes save as you edit.</p>
      </div>
    </section>
  )
}

function ToggleRow({ title, line, on, onChange }: { title: string; line: string; on: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-line last:border-b-0">
      <div className="min-w-0">
        <p className="label">{title}</p>
        <p className="caption text-ink-500 mt-0.5">{line}</p>
      </div>
      <Switch on={on} label={title} onChange={onChange} />
    </div>
  )
}

function PrivacySection() {
  const { prefs, setPrefs, deleteAllData, pushToast } = useApp()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <section className="card p-5 md:p-6" aria-label="Privacy and AI">
      <h2 className="h3">Privacy and AI</h2>
      <div className="flex flex-col mt-2">
        <ToggleRow
          title="Share summaries with clinics by default"
          line="You can still review each one"
          on={prefs.shareSummaries}
          onChange={() => setPrefs({ shareSummaries: !prefs.shareSummaries })}
        />
        <ToggleRow
          title="Save my symptom history"
          line="Turn off to stop saving new checks"
          on={prefs.saveHistory}
          onChange={() => setPrefs({ saveHistory: !prefs.saveHistory })}
        />
      </div>

      <div className="flex flex-col gap-2 mt-5">
        <Link to="/app/history" className="flex items-center justify-between gap-3 h-12 px-4 rounded-full bg-surface-soft hover:bg-indigo-50 transition-colors">
          <span className="label">Symptom history</span>
          <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500" aria-hidden />
        </Link>
        <Link to="/app/how-sola-works" className="flex items-center justify-between gap-3 h-12 px-4 rounded-full bg-surface-soft hover:bg-indigo-50 transition-colors">
          <span className="label">How Sola works and safety</span>
          <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500" aria-hidden />
        </Link>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-tile bg-danger-tint p-5 mt-5">
        <div className="min-w-0">
          <p className="label text-danger-ink">Delete my data</p>
          <p className="caption text-ink-600 mt-0.5">Removes visits, checks and reminders on this device</p>
        </div>
        <button type="button" className="btn btn-destructive flex-none" onClick={() => setConfirmOpen(true)}>
          Delete
        </button>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Delete all your data?">
        <p className="body text-ink-600">This clears your profile, visits, checks, reminders and settings on this device. It cannot be undone.</p>
        <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => setConfirmOpen(false)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-destructive flex-1"
            onClick={() => {
              deleteAllData()
              setConfirmOpen(false)
              pushToast('Data deleted')
            }}
          >
            Delete
          </button>
        </div>
      </Modal>
    </section>
  )
}

function NotificationsSection() {
  const { prefs, setPrefs } = useApp()
  const channels = ['SMS', 'Email', 'WhatsApp']

  function toggleChannel(c: string) {
    const has = prefs.channels.includes(c)
    setPrefs({ channels: has ? prefs.channels.filter((x) => x !== c) : [...prefs.channels, c] })
  }

  return (
    <section className="card p-5 md:p-6" aria-label="Notifications">
      <h2 className="h3">Notifications</h2>
      <div className="flex flex-col mt-2">
        <ToggleRow title="Appointment reminders" line="Before each booked visit" on={prefs.apptReminders} onChange={() => setPrefs({ apptReminders: !prefs.apptReminders })} />
        <ToggleRow
          title="Re-check reminders"
          line="Nudges to re-check symptoms you saved"
          on={prefs.recheckReminders}
          onChange={() => setPrefs({ recheckReminders: !prefs.recheckReminders })}
        />
      </div>
      <div className="mt-5">
        <p className="label">Channels</p>
        <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Notification channels">
          {channels.map((c) => {
            const on = prefs.channels.includes(c)
            return (
              <button key={c} type="button" aria-pressed={on} className={cn('chip', on && 'chip-selected')} onClick={() => toggleChannel(c)}>
                {c}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

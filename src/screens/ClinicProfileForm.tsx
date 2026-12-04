import { useState } from 'react'
import { useApp } from '../store'
import { Check, Pencil, Trash2 } from 'lucide-react'
import { Button, Switch } from '../ui'
import { clinicById, type Doctor } from '../data'
import { fmtPrice } from '../lib'

const CLINIC_ID = 'lekki-family'

interface ServiceDraft {
  label: string
  amount: number
}

interface Draft {
  name: string
  address: string
  phone: string
  about: string
  services: ServiceDraft[]
  doctors: Doctor[]
}

function draftFromClinic(): Draft {
  const c = clinicById(CLINIC_ID)
  return {
    name: c?.name ?? '',
    address: c?.address ?? '',
    phone: c?.phone ?? '',
    about: c?.about ?? '',
    services: (c?.prices ?? []).map((p) => ({ label: p.label, amount: p.amount })),
    doctors: (c?.doctors ?? []).map((d) => ({ ...d })),
  }
}

export function ClinicProfileForm() {
  const { pushToast } = useApp()
  const [snapshot, setSnapshot] = useState<Draft>(draftFromClinic)
  const [draft, setDraft] = useState<Draft>(draftFromClinic)
  const [publish, setPublish] = useState(true)
  const [editDoctor, setEditDoctor] = useState<number | null>(null)

  const dirty = JSON.stringify(draft) !== JSON.stringify(snapshot)

  function save() {
    setSnapshot(JSON.parse(JSON.stringify(draft)) as Draft)
    pushToast('Changes saved')
  }

  function discard() {
    setDraft(JSON.parse(JSON.stringify(snapshot)) as Draft)
    setEditDoctor(null)
    pushToast('Changes discarded')
  }

  function addService() {
    setDraft((d) => ({ ...d, services: [...d.services, { label: 'New service', amount: 5000 }] }))
  }

  return (
    <div className="flex flex-col gap-5 pb-24">
      <h1 className="h1">Clinic profile</h1>

      <section className="card p-6">
        <h2 className="h3">Details</h2>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="label block mb-2" htmlFor="cpf-name">
              Clinic name
            </label>
            <input id="cpf-name" className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div>
            <label className="label block mb-2" htmlFor="cpf-phone">
              Phone
            </label>
            <input id="cpf-phone" className="input tnum" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label block mb-2" htmlFor="cpf-address">
              Address
            </label>
            <input id="cpf-address" className="input" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label block mb-2" htmlFor="cpf-about">
              About
            </label>
            <textarea id="cpf-about" className="input" style={{ height: 96 }} value={draft.about} onChange={(e) => setDraft({ ...draft, about: e.target.value })} />
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="h3">Services</h2>
        <div className="mt-2">
          <div className="grid gap-3 py-2 caption text-ink-500 border-b border-line" style={{ gridTemplateColumns: '1fr 220px 56px' }}>
            <span>Service</span>
            <span>Price</span>
            <span />
          </div>
          {draft.services.map((s, i) => (
            <div key={i} className="grid gap-3 py-2 border-b border-line last:border-b-0 items-center" style={{ gridTemplateColumns: '1fr 220px 56px' }}>
              <input
                className="input h-11"
                aria-label={`Service name, row ${i + 1}`}
                value={s.label}
                onChange={(e) => setDraft({ ...draft, services: draft.services.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
              />
              <div className="flex items-center gap-2">
                <span className="caption text-ink-500 flex-none">₦</span>
                <input
                  className="input h-11 tnum"
                  aria-label={`Price for ${s.label}`}
                  inputMode="numeric"
                  value={s.amount}
                  onChange={(e) => {
                    const n = Number(e.target.value.replace(/\D/g, ''))
                    setDraft({ ...draft, services: draft.services.map((x, j) => (j === i ? { ...x, amount: n } : x)) })
                  }}
                />
                <span className="caption text-ink-500 flex-none tnum hidden sm:block">{fmtPrice(s.amount)}</span>
              </div>
              <button
                type="button"
                className="icon-btn justify-self-end"
                aria-label={`Remove ${s.label}`}
                disabled={draft.services.length === 1}
                onClick={() => setDraft({ ...draft, services: draft.services.filter((_, j) => j !== i) })}
              >
                <Trash2 size={16} strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
        <Button variant="secondary" className="mt-4" onClick={addService}>
          Add service
        </Button>
      </section>

      <section className="card p-6">
        <h2 className="h3">Doctors</h2>
        <div className="flex flex-col gap-2 mt-4">
          {draft.doctors.map((d, i) => (
            <div key={i} className="flex items-center gap-3 bg-surface-soft rounded-tile p-3">
              <span className="w-11 h-11 rounded-full bg-indigo-100 grid place-items-center caption font-semibold text-indigo-900 flex-none" aria-hidden>
                {d.name
                  .replace('Dr ', '')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </span>
              {editDoctor === i ? (
                <div className="flex-1 grid sm:grid-cols-2 gap-2 min-w-0">
                  <input
                    className="input h-11"
                    aria-label={`Name for doctor row ${i + 1}`}
                    value={d.name}
                    onChange={(e) => setDraft({ ...draft, doctors: draft.doctors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                  />
                  <input
                    className="input h-11"
                    aria-label={`Specialty for doctor row ${i + 1}`}
                    value={d.role}
                    onChange={(e) => setDraft({ ...draft, doctors: draft.doctors.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)) })}
                  />
                </div>
              ) : (
                <div className="flex-1 min-w-0">
                  <p className="label truncate">{d.name}</p>
                  <p className="caption text-ink-500 mt-0.5">{d.role}</p>
                </div>
              )}
              <button
                type="button"
                className="icon-btn flex-none"
                aria-label={editDoctor === i ? `Done editing ${d.name}` : `Edit ${d.name}`}
                onClick={() => setEditDoctor(editDoctor === i ? null : i)}
              >
                {editDoctor === i ? <Check size={18} strokeWidth={1.75} /> : <Pencil size={18} strokeWidth={1.75} />}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="h3">Publish</h2>
            <p className="caption text-ink-500 mt-0.5">Visible to patients</p>
          </div>
          <Switch on={publish} label="Publish clinic profile" onChange={() => setPublish((v) => !v)} />
        </div>
      </section>

      {dirty && (
        <div className="sticky bottom-4 z-20">
          <div className="bg-surface rounded-card shadow-e2 p-3 flex items-center gap-3">
            <p className="caption text-ink-600 mr-auto">Unsaved changes</p>
            <button type="button" className="btn btn-ghost" onClick={discard}>
              Discard
            </button>
            <button type="button" className="btn btn-primary" onClick={save}>
              Save changes
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

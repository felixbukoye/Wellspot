import { useEffect, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Button, Modal } from '../ui'
import { useApp } from '../store'
import { cn } from '../lib'
import type { HealthDetails } from '../data'

const SEXES: HealthDetails['sex'][] = ['Female', 'Male', 'Other']

export function HealthDetailsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { healthDetails, saveHealthDetails, skipHealthDetails, pushToast } = useApp()
  const [age, setAge] = useState('')
  const [sex, setSex] = useState<HealthDetails['sex']>('')
  const [location, setLocation] = useState('Lekki, Lagos')
  const [more, setMore] = useState(false)
  const [conditions, setConditions] = useState<string[]>([])
  const [allergies, setAllergies] = useState<string[]>([])
  const [medicines, setMedicines] = useState<string[]>([])
  const [conditionInput, setConditionInput] = useState('')
  const [allergyInput, setAllergyInput] = useState('')
  const [medicineInput, setMedicineInput] = useState('')

  useEffect(() => {
    if (!open) return
    if (healthDetails) {
      setAge(healthDetails.age)
      setSex(healthDetails.sex)
      setLocation(healthDetails.location)
      setConditions(healthDetails.conditions)
      setAllergies(healthDetails.allergies)
      setMedicines(healthDetails.medicines)
      setMore(healthDetails.conditions.length > 0 || healthDetails.allergies.length > 0 || healthDetails.medicines.length > 0)
    } else {
      setAge('')
      setSex('')
      setLocation('Lekki, Lagos')
      setConditions([])
      setAllergies([])
      setMedicines([])
      setMore(false)
    }
    setConditionInput('')
    setAllergyInput('')
    setMedicineInput('')
  }, [open, healthDetails])

  function save() {
    saveHealthDetails({ age, sex, location: location.trim(), conditions, allergies, medicines })
    pushToast('Health details saved')
    onClose()
  }

  function skip() {
    skipHealthDetails()
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Add health details">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label block mb-2" htmlFor="hd-age">
              Age
            </label>
            <input
              id="hd-age"
              className="input tnum"
              inputMode="numeric"
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
              placeholder="31"
            />
          </div>
          <div>
            <label className="label block mb-2" htmlFor="hd-location">
              Location
            </label>
            <input id="hd-location" className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>

        <div>
          <p className="label mb-2">Sex</p>
          <div role="group" aria-label="Sex" className="inline-flex bg-surface-soft rounded-full p-1">
            {SEXES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSex(s)}
                aria-pressed={sex === s}
                className={cn(
                  'h-10 px-4 rounded-full caption font-medium transition-colors',
                  sex === s ? 'bg-indigo-100 text-indigo-900' : 'text-ink-600',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMore((v) => !v)}
          aria-expanded={more}
          className="flex items-center justify-between w-full h-12 px-4 rounded-input bg-surface-soft label text-ink-900"
        >
          More details
          <ChevronDown size={18} strokeWidth={1.75} className={cn('text-ink-500 transition-transform', more && 'rotate-180')} />
        </button>

        {more && (
          <div className="flex flex-col gap-4 anim-fade">
            <ChipInput
              id="hd-conditions"
              label="Conditions"
              placeholder="Add a condition"
              values={conditions}
              input={conditionInput}
              setInput={setConditionInput}
              onAdd={(v) => setConditions((l) => (l.includes(v) ? l : [...l, v]))}
              onRemove={(v) => setConditions((l) => l.filter((x) => x !== v))}
            />
            <ChipInput
              id="hd-allergies"
              label="Allergies"
              placeholder="Add an allergy"
              values={allergies}
              input={allergyInput}
              setInput={setAllergyInput}
              onAdd={(v) => setAllergies((l) => (l.includes(v) ? l : [...l, v]))}
              onRemove={(v) => setAllergies((l) => l.filter((x) => x !== v))}
            />
            <ChipInput
              id="hd-medicines"
              label="Medicines"
              placeholder="Add a medicine"
              values={medicines}
              input={medicineInput}
              setInput={setMedicineInput}
              onAdd={(v) => setMedicines((l) => (l.includes(v) ? l : [...l, v]))}
              onRemove={(v) => setMedicines((l) => l.filter((x) => x !== v))}
            />
          </div>
        )}

        <p className="caption text-ink-500">Stored securely. Shared with a clinic only when you choose.</p>

        <Button variant="primary" full onClick={save}>
          Save
        </Button>
        <Button variant="ghost" full onClick={skip}>
          Skip for now
        </Button>
      </div>
    </Modal>
  )
}

function ChipInput({
  id,
  label,
  placeholder,
  values,
  input,
  setInput,
  onAdd,
  onRemove,
}: {
  id: string
  label: string
  placeholder: string
  values: string[]
  input: string
  setInput: (v: string) => void
  onAdd: (v: string) => void
  onRemove: (v: string) => void
}) {
  function add() {
    const v = input.trim()
    if (!v) return
    onAdd(v)
    setInput('')
  }
  return (
    <div>
      <label className="label block mb-2" htmlFor={id}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          className="input min-w-0 flex-1"
          value={input}
          placeholder={placeholder}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
        />
        <button type="button" className="btn btn-compact btn-secondary" onClick={add}>
          Add
        </button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {values.map((v) => (
            <span key={v} className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-indigo-100 text-indigo-900 caption font-medium">
              {v}
              <button type="button" onClick={() => onRemove(v)} aria-label={`Remove ${v}`} className="-mr-1 -my-1 p-1.5 rounded-full hover:bg-indigo-200 transition-colors">
                <X size={14} strokeWidth={2} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

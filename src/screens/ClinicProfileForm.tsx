import { useState } from 'react'
import { useApp } from '../store'
import { cn, fmtPrice } from '../lib'

const ALL_SERVICES = ['General consultation', 'Lab tests', 'Vaccination', 'Antenatal check', 'Wound care', 'Paediatrics', 'Pharmacy', 'Ultrasound']

export function ClinicProfileForm() {
  const { pushToast } = useApp()
  const [name, setName] = useState('Wellspot Clinic Ikoyi')
  const [phone, setPhone] = useState('0800 000 0000')
  const [area, setArea] = useState('126 Awolowo Road, Ikoyi')
  const [about, setAbout] = useState('A quiet clinic for everyday care, lab tests and follow ups. Book ahead or walk in during opening hours.')
  const [price, setPrice] = useState('15000')
  const [hours, setHours] = useState('Open until 6:00 pm')
  const [services, setServices] = useState<string[]>(['General consultation', 'Lab tests', 'Vaccination', 'Antenatal check', 'Wound care'])

  function toggleService(s: string) {
    setServices((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]))
  }

  return (
    <div className="flex flex-col gap-5 max-w-[640px]">
      <h1 className="h1">Clinic profile</h1>

      <div className="card p-5 md:p-6 flex flex-col gap-4">
        <div>
          <label className="label block mb-2" htmlFor="cp-name">
            Clinic name
          </label>
          <input id="cp-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label block mb-2" htmlFor="cp-area">
            Address and area
          </label>
          <input id="cp-area" className="input" value={area} onChange={(e) => setArea(e.target.value)} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label block mb-2" htmlFor="cp-phone">
              Phone
            </label>
            <input id="cp-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="label block mb-2" htmlFor="cp-hours">
              Opening hours
            </label>
            <input id="cp-hours" className="input" value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label block mb-2" htmlFor="cp-about">
            About
          </label>
          <textarea id="cp-about" className="input" value={about} onChange={(e) => setAbout(e.target.value)} />
        </div>
        <div>
          <label className="label block mb-2" htmlFor="cp-price">
            Consultation price in naira
          </label>
          <input id="cp-price" className="input tnum" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ''))} />
          <p className="caption text-ink-500 mt-2">Shown to patients as {fmtPrice(Number(price) || 0)}.</p>
        </div>
      </div>

      <div className="card p-5 md:p-6">
        <h2 className="h3">Services</h2>
        <div className="flex flex-wrap gap-2 mt-4">
          {ALL_SERVICES.map((s) => (
            <button key={s} type="button" onClick={() => toggleService(s)} aria-pressed={services.includes(s)} className={cn('chip', services.includes(s) && 'chip-selected')}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <button type="button" className="btn btn-primary self-start" onClick={() => pushToast('Profile updated')}>
        Save changes
      </button>
    </div>
  )
}

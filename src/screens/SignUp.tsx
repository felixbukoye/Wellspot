import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, CalendarDays, ShieldCheck, Stethoscope } from 'lucide-react'
import { useApp } from '../store'
import { Logo, Object3D } from '../ui'
import { cn } from '../lib'

export function SignUp() {
  const { session, signUp } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState('Kemi Balogun')
  const [email, setEmail] = useState('kemi.balogun@example.com')
  const [phone, setPhone] = useState('0801 234 5678')
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({})

  if (session) return <Navigate to="/app" replace />

  function submit() {
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Enter a valid email address.'
    if (phone.trim() && !/^[0-9+\-\s()]{7,}$/.test(phone.trim())) next.phone = 'Enter a valid phone number.'
    setErrors(next)
    if (Object.keys(next).length) return
    signUp(name.trim(), email.trim(), phone.trim())
    navigate('/app')
  }

  const points = [
    { icon: Stethoscope, text: 'Check symptoms with Sola' },
    { icon: CalendarDays, text: 'Book and manage visits' },
    { icon: ShieldCheck, text: 'Your data stays on this device' },
  ]

  return (
    <div className="min-h-dvh md:grid md:grid-cols-2 bg-surface">
      <div className="grad hidden md:flex flex-col p-8">
        <Logo light />
        <div className="my-auto max-w-[440px]">
          <h1 className="h1 text-white">One account, two views.</h1>
          <p className="body-lg text-white mt-3">Wellspot for your care. Clinic view for your practice.</p>
          <div className="flex flex-col gap-4 mt-8">
            {points.map((p) => (
              <div key={p.text} className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full glass grid place-items-center text-white flex-none">
                  <p.icon size={20} strokeWidth={1.75} />
                </span>
                <span className="body text-white">{p.text}</span>
              </div>
            ))}
          </div>
        </div>
        <Object3D name="stethoscope" size={140} className="self-start" />
      </div>

      <div className="flex flex-col px-4 py-8 md:px-12 md:py-0 min-h-dvh md:min-h-dvh">
        <div className="md:hidden">
          <Logo />
        </div>
        <div className="my-auto w-full max-w-[400px] mx-auto py-10">
          <h1 className="h1">Create account</h1>
          <form
            className="mt-6 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <div>
              <label className="label block mb-2" htmlFor="su-name">
                Name
              </label>
              <input
                id="su-name"
                className={cn('input', errors.name && 'input-error')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
              {errors.name && (
                <p className="caption text-danger-ink flex items-center gap-1.5 mt-2">
                  <AlertCircle size={14} strokeWidth={1.75} />
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label className="label block mb-2" htmlFor="su-email">
                Email
              </label>
              <input
                id="su-email"
                className={cn('input', errors.email && 'input-error')}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {errors.email && (
                <p className="caption text-danger-ink flex items-center gap-1.5 mt-2">
                  <AlertCircle size={14} strokeWidth={1.75} />
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label className="label block mb-2" htmlFor="su-phone">
                Phone
              </label>
              <input
                id="su-phone"
                className={cn('input', errors.phone && 'input-error')}
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
              {errors.phone && (
                <p className="caption text-danger-ink flex items-center gap-1.5 mt-2">
                  <AlertCircle size={14} strokeWidth={1.75} />
                  {errors.phone}
                </p>
              )}
            </div>
            <button type="submit" className="btn btn-primary w-full mt-2">
              Create account
            </button>
            <button type="button" className="btn btn-ghost w-full" onClick={() => navigate('/')}>
              Back
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

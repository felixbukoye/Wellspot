import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Check, Eye, EyeOff } from 'lucide-react'
import { Input, Logo, Modal } from '../ui'
import { LoginModal } from '../components'
import { useApp } from '../store'
import { cn } from '../lib'

export function SignUp() {
  const { session, signUp } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') ?? '/app'
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string; password?: string; agree?: string }>({})
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)

  if (session) return <Navigate to={next} replace />

  function submit() {
    const nextErrors: typeof errors = {}
    if (!name.trim()) nextErrors.name = 'Enter your full name.'
    if (!/^\+?[0-9][0-9\s-]{6,}$/.test(phone.trim())) nextErrors.phone = 'Enter a valid phone number.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (!agree) nextErrors.agree = 'Agree to the terms to continue.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    signUp(name.trim(), email.trim(), phone.trim())
    navigate(next)
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <div className="grad h-[132px] px-4 md:px-8">
        <div className="mx-auto max-w-[1120px] h-full flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Back to home"
            className="w-11 h-11 rounded-full glass grid place-items-center text-white flex-none"
          >
            <ArrowLeft size={20} strokeWidth={1.75} />
          </button>
          <Logo light />
        </div>
      </div>

      <div className="px-4 pb-16 -mt-[76px] relative z-10 flex justify-center">
        <div className="bg-surface rounded-modal p-6 w-full max-w-[440px]">
          <h1 className="h2">Create your account</h1>
          <form
            className="mt-5 flex flex-col gap-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <Input
              label="Full name"
              id="su-name"
              value={name}
              error={errors.name}
              autoComplete="name"
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors((x) => ({ ...x, name: undefined }))
              }}
            />
            <Input
              label="Phone number"
              id="su-phone"
              type="tel"
              value={phone}
              error={errors.phone}
              autoComplete="tel"
              placeholder="0801 234 5678"
              onChange={(e) => {
                setPhone(e.target.value)
                if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }))
              }}
            />
            <Input
              label="Email"
              id="su-email"
              type="email"
              value={email}
              error={errors.email}
              autoComplete="email"
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((x) => ({ ...x, email: undefined }))
              }}
            />
            <div>
              <label className="label block mb-2" htmlFor="su-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="su-password"
                  type={showPassword ? 'text' : 'password'}
                  className={cn('input pr-12', errors.password && 'input-error')}
                  value={password}
                  autoComplete="new-password"
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((x) => ({ ...x, password: undefined }))
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 icon-btn"
                >
                  {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                </button>
              </div>
              {errors.password && (
                <p className="caption text-danger-ink flex items-center gap-1.5 mt-2">
                  <AlertCircle size={14} strokeWidth={1.75} />
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={agree}
                  aria-label="I agree to the Terms and Privacy Policy"
                  onClick={() => {
                    setAgree((v) => !v)
                    if (errors.agree) setErrors((x) => ({ ...x, agree: undefined }))
                  }}
                  className="relative w-11 h-11 -ml-2 flex-none grid place-items-center rounded-full"
                >
                  <span
                    className={cn(
                      'w-6 h-6 rounded-md grid place-items-center border transition-colors',
                      agree ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-surface-soft border-line text-transparent',
                    )}
                  >
                    <Check size={16} strokeWidth={2.5} />
                  </span>
                </button>
                <p className="body text-ink-600 mt-2.5">
                  I agree to the{' '}
                  <button type="button" className="text-indigo-700 font-medium" onClick={() => setTermsOpen(true)}>
                    Terms
                  </button>{' '}
                  and{' '}
                  <button type="button" className="text-indigo-700 font-medium" onClick={() => setPrivacyOpen(true)}>
                    Privacy Policy
                  </button>
                </p>
              </div>
              {errors.agree && (
                <p className="caption text-danger-ink flex items-center gap-1.5 mt-2">
                  <AlertCircle size={14} strokeWidth={1.75} />
                  {errors.agree}
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primary w-full mt-1">
              Create account
            </button>
            <p className="caption text-ink-500 text-center">
              Have an account?{' '}
              <button type="button" className="text-indigo-700 font-medium" onClick={() => setLoginOpen(true)}>
                Log in
              </button>
            </p>
          </form>
        </div>
      </div>

      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} title="Terms">
        <p className="body text-ink-600">
          Wellspot guides you to care. It does not diagnose. In an emergency, call 112 or go to the nearest emergency unit.
        </p>
        <button type="button" className="btn btn-primary w-full mt-6" onClick={() => setTermsOpen(false)}>
          Close
        </button>
      </Modal>
      <Modal open={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Privacy">
        <p className="body text-ink-600">
          Wellspot stores your details and symptom answers in this browser. Nothing is sent to a server. Health details are shared with a clinic only when you
          choose.
        </p>
        <button type="button" className="btn btn-primary w-full mt-6" onClick={() => setPrivacyOpen(false)}>
          Close
        </button>
      </Modal>
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} next={next} />
    </div>
  )
}

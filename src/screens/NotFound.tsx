import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Logo } from '../ui'

export function NotFound() {
  return (
    <div className="min-h-dvh bg-canvas grid place-items-center px-4">
      <div className="card p-8 max-w-[380px] w-full text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <span className="w-14 h-14 rounded-card bg-indigo-100 grid place-items-center text-indigo-400 mx-auto mt-6" aria-hidden>
          <Compass size={28} strokeWidth={1.75} />
        </span>
        <h1 className="h2 mt-4">Page not found</h1>
        <p className="body text-ink-600 mt-2">The link may be old or mistyped.</p>
        <Link to="/app" className="btn btn-primary w-full mt-6">
          Back to home
        </Link>
      </div>
    </div>
  )
}

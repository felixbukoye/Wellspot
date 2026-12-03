import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Disclaimer } from '../ui'

/* Shared centred sheet with a gradient band behind the top, used by S5, S6 and S7 */
export function CheckLayout({
  back,
  topRight,
  children,
  footerDisclaimer = true,
}: {
  back?: () => void
  topRight?: ReactNode
  children: ReactNode
  footerDisclaimer?: boolean
}) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center">
      <div className="grad rounded-card h-[110px] w-full max-w-[640px]" aria-hidden />
      <div className="bg-surface rounded-modal w-full max-w-[640px] -mt-[76px] relative z-10 p-6 md:p-8">
        {(back || topRight) && (
          <div className="flex items-center justify-between min-h-11">
            {back ? (
              <button type="button" onClick={back} aria-label="Back" className="icon-btn -ml-2">
                <ArrowLeft size={20} strokeWidth={1.75} />
              </button>
            ) : (
              <span />
            )}
            {topRight}
          </div>
        )}
        {children}
        {footerDisclaimer && <Disclaimer className="mt-6" />}
      </div>
    </div>
  )
}

export function goHome(navigate: () => void) {
  navigate()
}

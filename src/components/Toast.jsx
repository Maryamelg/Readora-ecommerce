import { useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { CheckIcon } from './Icons'

export default function Toast() {
  const { toast, dismissToast } = useApp()

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(dismissToast, 3200)
    return () => clearTimeout(timer)
  }, [toast, dismissToast])

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <CheckIcon width={16} height={16} />
          {toast.message}
        </div>
      )}
    </div>
  )
}

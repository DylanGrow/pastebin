import { useEffect, type FC } from 'react'

interface Props {
  message: string
  type?: 'success' | 'error' | 'info'
  onDismiss: () => void
  duration?: number
}

const Toast: FC<Props> = ({ message, type = 'success', onDismiss, duration = 4000 }) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, duration)
    return () => clearTimeout(t)
  }, [duration, onDismiss])

  const colorMap = {
    success: 'border-green-mid text-green-base bg-surface',
    error:   'border-red text-red bg-surface',
    info:    'border-border text-text-secondary bg-surface',
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded border font-mono text-sm shadow-card animate-slideUp ${colorMap[type]}`}
    >
      <span>{message}</span>
      <button
        onClick={onDismiss}
        className="text-text-muted hover:text-text-primary transition-colors ml-1"
        aria-label="Dismiss"
      >✕</button>
    </div>
  )
}

export default Toast

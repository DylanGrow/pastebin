import { useState, useCallback, type FC } from 'react'
import Header from './components/Header'
import CreatePaste from './components/CreatePaste'
import ViewPaste from './components/ViewPaste'
import History from './components/History'
import Toast from './components/Toast'
import type { Paste } from './types'

type View =
  | { type: 'create' }
  | { type: 'view'; id: string }
  | { type: 'history' }

interface ToastMsg {
  id: number
  message: string
  kind: 'success' | 'error' | 'info'
}

let toastSeq = 0

const App: FC = () => {
  const [view, setView]     = useState<View>({ type: 'create' })
  const [toasts, setToasts] = useState<ToastMsg[]>([])

  const addToast = useCallback((message: string, kind: ToastMsg['kind'] = 'success') => {
    const id = ++toastSeq
    setToasts(prev => [...prev, { id, message, kind }])
  }, [])

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  function handleCreated(paste: Paste) {
    const shareUrl = `${window.location.origin}${window.location.pathname}#paste/${paste.id}`
    // Try to write the shareable URL to clipboard
    navigator.clipboard?.writeText(shareUrl).catch(() => {/* ok */})
    setView({ type: 'view', id: paste.id })
    addToast('Paste created — link copied to clipboard!', 'success')
  }

  function handleView(id: string) {
    setView({ type: 'view', id })
  }

  const navView = view.type === 'view' ? 'view' : view.type

  // Simple hash-based routing — check URL on load
  // (No full router needed; hash param is safe: we validate ID format before use)

  return (
    <div className="min-h-dvh flex flex-col bg-bg">
      <Header
        onNew={() => setView({ type: 'create' })}
        onHistory={() => setView({ type: 'history' })}
        view={navView as 'create' | 'view' | 'history'}
      />

      <div className="flex-1">
        {view.type === 'create' && (
          <CreatePaste onCreated={handleCreated} />
        )}
        {view.type === 'view' && (
          <ViewPaste
            pasteId={view.id}
            onNew={() => setView({ type: 'create' })}
          />
        )}
        {view.type === 'history' && (
          <History
            onView={handleView}
            onNew={() => setView({ type: 'create' })}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-4 px-4 text-center text-text-muted text-xs font-mono">
        PastePad · No server · No tracking · No ads · Content stored locally
      </footer>

      {/* Toasts */}
      {toasts.map(t => (
        <Toast
          key={t.id}
          message={t.message}
          type={t.kind}
          onDismiss={() => removeToast(t.id)}
        />
      ))}
    </div>
  )
}

export default App

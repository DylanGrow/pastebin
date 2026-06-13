import { useState, useEffect, type FC } from 'react'
import { listPastes, deletePaste, formatExpiry, LANG_LABELS, storageUsedBytes } from '../lib/store'
import type { Paste } from '../types'

interface Props {
  onView: (id: string) => void
  onNew: () => void
}

const History: FC<Props> = ({ onView, onNew }) => {
  const [pastes, setPastes]       = useState<Paste[]>([])
  const [usedBytes, setUsedBytes] = useState(0)
  const [confirmAll, setConfirmAll] = useState(false)

  function load() {
    setPastes(listPastes())
    setUsedBytes(storageUsedBytes())
  }

  useEffect(() => { load() }, [])

  function handleDelete(id: string) {
    deletePaste(id)
    load()
  }

  function handleClearAll() {
    pastes.forEach(p => deletePaste(p.id))
    load()
    setConfirmAll(false)
  }

  const usedKB = (usedBytes / 1024).toFixed(1)
  const quotaKB = '5,000'

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-text-primary font-mono text-xl font-semibold mb-1">History</h1>
          <p className="text-text-muted text-xs font-mono">
            {pastes.length} paste{pastes.length !== 1 ? 's' : ''} · {usedKB} KB / ~{quotaKB} KB used
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onNew} className="btn-primary text-xs px-4 py-2">
            + New Paste
          </button>
          {pastes.length > 0 && (
            confirmAll ? (
              <>
                <button
                  onClick={handleClearAll}
                  className="btn-ghost text-xs border-red text-red hover:border-red"
                >
                  Confirm clear all
                </button>
                <button onClick={() => setConfirmAll(false)} className="btn-ghost text-xs">Cancel</button>
              </>
            ) : (
              <button
                onClick={() => setConfirmAll(true)}
                className="btn-ghost text-xs hover:border-red hover:text-red"
              >
                Clear all
              </button>
            )
          )}
        </div>
      </div>

      {pastes.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-4xl mb-4 text-text-muted" aria-hidden="true">◈</div>
          <p className="text-text-muted font-mono text-sm mb-4">No pastes yet.</p>
          <button onClick={onNew} className="btn-primary">+ Create your first paste</button>
        </div>
      ) : (
        <div className="grid gap-2">
          {pastes.map(paste => (
            <PasteRow
              key={paste.id}
              paste={paste}
              onView={() => onView(paste.id)}
              onDelete={() => handleDelete(paste.id)}
            />
          ))}
        </div>
      )}
    </main>
  )
}

interface RowProps {
  paste: Paste
  onView: () => void
  onDelete: () => void
}

const PasteRow: FC<RowProps> = ({ paste, onView, onDelete }) => {
  const [confirmDel, setConfirmDel] = useState(false)
  const preview = paste.content.slice(0, 80).replace(/\n/g, ' ').trim()
  const expLabel = formatExpiry(paste.expiresAt)
  const age = formatAge(paste.createdAt)

  return (
    <div className="border border-border rounded bg-surface hover:border-green-dim transition-colors group animate-slideUp">
      <div className="flex items-start gap-3 p-3">
        {/* Main info */}
        <button
          onClick={onView}
          className="flex-1 text-left min-w-0 cursor-pointer bg-transparent border-0 p-0"
          aria-label={`View paste: ${paste.title}`}
        >
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-text-primary font-mono text-sm font-semibold group-hover:text-green-base transition-colors truncate">
              {paste.title}
            </span>
            <span className="stat-pill shrink-0">{LANG_LABELS[paste.lang] ?? paste.lang}</span>
            {paste.burnAfterRead && <span className="stat-pill border-amber text-amber shrink-0 text-xs">🔥</span>}
          </div>
          <p className="text-text-muted font-mono text-xs truncate">{preview || '(empty)'}</p>
          <div className="flex gap-3 mt-1.5 text-xs text-text-muted font-mono flex-wrap">
            <span>Created {age}</span>
            <span>Expires: {expLabel}</span>
            <span>{paste.views} view{paste.views !== 1 ? 's' : ''}</span>
          </div>
        </button>

        {/* Row actions */}
        <div className="flex items-center gap-1 shrink-0">
          {confirmDel ? (
            <>
              <button
                onClick={() => { onDelete(); setConfirmDel(false) }}
                className="btn-ghost text-xs px-2 py-1 border-red text-red"
                aria-label="Confirm delete"
              >✓</button>
              <button
                onClick={() => setConfirmDel(false)}
                className="btn-ghost text-xs px-2 py-1"
                aria-label="Cancel"
              >✕</button>
            </>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); setConfirmDel(true) }}
              className="btn-ghost text-xs px-2 py-1 hover:border-red hover:text-red opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Delete paste"
            >🗑</button>
          )}
        </div>
      </div>
    </div>
  )
}

function formatAge(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export default History

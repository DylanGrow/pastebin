import { useState, useEffect, type FC } from 'react'
import { getPaste, deletePaste, formatExpiry, LANG_LABELS } from '../lib/store'
import { tokenize } from '../lib/highlight'
import type { Paste } from '../types'

interface Props {
  pasteId: string
  onNew: () => void
}

const ViewPaste: FC<Props> = ({ pasteId, onNew }) => {
  const [paste, setPaste]       = useState<Paste | null | 'loading'>('loading')
  const [copied, setCopied]     = useState(false)
  const [deleted, setDeleted]   = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  useEffect(() => {
    const p = getPaste(pasteId)
    setPaste(p)
  }, [pasteId])

  async function handleCopy() {
    if (!paste || paste === 'loading') return
    try {
      await navigator.clipboard.writeText(paste.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API not available — graceful degradation
    }
  }

  function handleDelete() {
    if (!paste || paste === 'loading') return
    deletePaste(paste.id)
    setDeleted(true)
  }

  if (paste === 'loading') {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16 text-center animate-fadeIn">
        <div className="text-green-base font-mono text-sm">Loading...</div>
      </main>
    )
  }

  if (deleted) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16 text-center animate-fadeIn">
        <p className="text-text-muted font-mono text-sm mb-4">Paste deleted.</p>
        <button onClick={onNew} className="btn-primary">+ New Paste</button>
      </main>
    )
  }

  if (!paste) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16 text-center animate-fadeIn">
        <div className="text-6xl mb-4" aria-hidden="true">◈</div>
        <h1 className="text-text-primary font-mono text-lg mb-2">Paste not found</h1>
        <p className="text-text-muted font-mono text-sm mb-6">
          This paste may have expired, been deleted, or never existed.
        </p>
        <button onClick={onNew} className="btn-primary">+ New Paste</button>
      </main>
    )
  }

  const tokens   = tokenize(paste.content, paste.lang)
  const lines    = paste.content.split('\n')
  const lineCount = lines.length
  const expLabel = formatExpiry(paste.expiresAt)

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Paste header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-text-primary font-mono text-lg font-semibold mb-1">
            {paste.title}
          </h1>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="stat-pill">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1" fill="none"/><path d="M5 3v2.5L7 7"/></svg>
              {expLabel}
            </span>
            <span className="stat-pill">{LANG_LABELS[paste.lang] ?? paste.lang}</span>
            <span className="stat-pill">{lineCount} line{lineCount !== 1 ? 's' : ''}</span>
            <span className="stat-pill">{paste.views} view{paste.views !== 1 ? 's' : ''}</span>
            {paste.burnAfterRead && (
              <span className="stat-pill border-amber text-amber">🔥 burn after read</span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleCopy} className="btn-ghost text-xs" aria-label="Copy to clipboard">
            {copied ? '✓ Copied' : '⧉ Copy'}
          </button>
          <button onClick={onNew} className="btn-ghost text-xs" aria-label="New paste">
            + New
          </button>
          {showDelete ? (
            <>
              <button
                onClick={handleDelete}
                className="btn-ghost text-xs border-red text-red hover:border-red hover:text-red"
                aria-label="Confirm delete"
              >
                Confirm delete
              </button>
              <button
                onClick={() => setShowDelete(false)}
                className="btn-ghost text-xs"
                aria-label="Cancel delete"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowDelete(true)}
              className="btn-ghost text-xs hover:border-red hover:text-red"
              aria-label="Delete paste"
            >
              🗑 Delete
            </button>
          )}
        </div>
      </div>

      {/* Code block — XSS-safe: tokens rendered via React text nodes, never innerHTML */}
      <div
        className="border border-border rounded overflow-hidden bg-surface shadow-card"
        role="region"
        aria-label="Paste content"
      >
        {/* Code toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-panel">
          <div className="flex gap-1.5" aria-hidden="true">
            <div className="w-2.5 h-2.5 rounded-full bg-red/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-dim" />
          </div>
          <span className="text-text-muted text-xs font-mono">
            {paste.lang === 'plain' ? 'text' : paste.lang}
          </span>
        </div>

        {/* Scrollable code area */}
        <div className="overflow-x-auto">
          <table
            className="w-full text-sm font-mono leading-relaxed"
            aria-label="Code content"
          >
            <tbody>
              {tokens.map((lineTokens, lineIdx) => (
                <tr key={lineIdx} className="hover:bg-panel/60 transition-colors group">
                  {/* Line number */}
                  <td
                    className="select-none text-text-muted text-right pr-4 pl-4 py-0.5 border-r border-border w-12 min-w-12 align-top"
                    aria-hidden="true"
                    style={{ userSelect: 'none' }}
                  >
                    {lineIdx + 1}
                  </td>
                  {/* Line content — XSS-safe: span children are text nodes */}
                  <td className="pl-4 pr-4 py-0.5 whitespace-pre align-top">
                    {lineTokens.length === 1 && lineTokens[0].text === '' ? (
                      <span>&nbsp;</span>
                    ) : (
                      lineTokens.map((tok, ti) => (
                        <span key={ti} className={tok.cls ? tok.cls : undefined}>
                          {tok.text}
                        </span>
                      ))
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}

export default ViewPaste

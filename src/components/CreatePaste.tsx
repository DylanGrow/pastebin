import { useState, useRef, type FC, type ChangeEvent, type FormEvent } from 'react'
import {
  createPaste, LANG_LABELS, EXPIRY_LABELS, SUPPORTED_LANGS, EXPIRY_OPTIONS
} from '../lib/store'
import type { SyntaxLang, ExpiryOption, Paste } from '../types'

interface Props {
  onCreated: (paste: Paste) => void
}

const CreatePaste: FC<Props> = ({ onCreated }) => {
  const [content, setContent]             = useState('')
  const [title, setTitle]                 = useState('')
  const [lang, setLang]                   = useState<SyntaxLang>('plain')
  const [expiry, setExpiry]               = useState<ExpiryOption>('24h')
  const [burnAfterRead, setBurnAfterRead] = useState(false)
  const [charCount, setCharCount]         = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const MAX_CHARS = 100_000

  function handleContent(e: ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value
    if (val.length > MAX_CHARS) return
    setContent(val)
    setCharCount(val.length)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    const paste = createPaste({ content, lang, title, expiry, burnAfterRead })
    onCreated(paste)
  }

  const pct = Math.round((charCount / MAX_CHARS) * 100)

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-text-primary font-mono text-xl font-semibold mb-1">
          New Paste <span className="cursor-blink" />
        </h1>
        <p className="text-text-muted text-sm">
          Content is stored locally in your browser. Nothing leaves your device.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Options bar */}
        <div className="flex flex-wrap gap-3 mb-3 items-end">
          {/* Title */}
          <div className="flex-1 min-w-48">
            <label htmlFor="paste-title" className="block text-xs text-text-muted mb-1.5 font-mono">
              Title
            </label>
            <input
              id="paste-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Untitled"
              maxLength={120}
              className="w-full bg-surface border border-border rounded px-3 py-2 font-mono text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-green-mid transition-colors"
              autoComplete="off"
              spellCheck="false"
            />
          </div>

          {/* Language */}
          <div>
            <label htmlFor="paste-lang" className="block text-xs text-text-muted mb-1.5 font-mono">
              Syntax
            </label>
            <select
              id="paste-lang"
              value={lang}
              onChange={e => setLang(e.target.value as SyntaxLang)}
              className="bg-surface border border-border rounded px-3 py-2 font-mono text-sm text-text-primary focus:outline-none focus:border-green-mid transition-colors cursor-pointer"
            >
              {SUPPORTED_LANGS.map(l => (
                <option key={l} value={l}>{LANG_LABELS[l]}</option>
              ))}
            </select>
          </div>

          {/* Expiry */}
          <div>
            <label htmlFor="paste-expiry" className="block text-xs text-text-muted mb-1.5 font-mono">
              Expires
            </label>
            <select
              id="paste-expiry"
              value={expiry}
              onChange={e => setExpiry(e.target.value as ExpiryOption)}
              className="bg-surface border border-border rounded px-3 py-2 font-mono text-sm text-text-primary focus:outline-none focus:border-green-mid transition-colors cursor-pointer"
            >
              {EXPIRY_OPTIONS.map(o => (
                <option key={o} value={o}>{EXPIRY_LABELS[o]}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Textarea */}
        <div className="relative mb-2">
          <textarea
            ref={textareaRef}
            id="paste-content"
            aria-label="Paste content"
            className="paste-textarea"
            value={content}
            onChange={handleContent}
            placeholder="Paste your code or text here..."
            spellCheck="false"
            autoCorrect="off"
            autoCapitalize="off"
            required
            rows={20}
          />
          {/* Line count overlay */}
          <div
            className="absolute bottom-3 right-3 text-text-muted text-xs font-mono pointer-events-none select-none"
            aria-live="polite"
            aria-atomic="true"
          >
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </div>
        </div>

        {/* Character progress bar */}
        {charCount > 0 && (
          <div className="mb-4">
            <div className="h-0.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: pct > 90 ? '#c04040' : pct > 70 ? '#d4a040' : '#5cba4a'
                }}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={MAX_CHARS}
                aria-valuenow={charCount}
                aria-label="Character usage"
              />
            </div>
          </div>
        )}

        {/* Options row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* Burn after read toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none group">
            <div className="relative">
              <input
                type="checkbox"
                className="sr-only"
                checked={burnAfterRead}
                onChange={e => setBurnAfterRead(e.target.checked)}
                id="burn-toggle"
              />
              <div
                className={`w-10 h-5 rounded-full border transition-all duration-200 ${
                  burnAfterRead
                    ? 'bg-green-dim border-green-mid'
                    : 'bg-panel border-border'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform duration-200 ${
                    burnAfterRead ? 'translate-x-5 bg-green-base' : 'bg-muted'
                  }`}
                />
              </div>
            </div>
            <span className="text-sm text-text-secondary font-mono group-hover:text-text-primary transition-colors">
              🔥 Burn after read
            </span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary"
            disabled={!content.trim()}
            aria-label="Create paste"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0L16 8L8 16L6.6 14.6L12.2 9H0V7H12.2L6.6 1.4L8 0Z"/>
            </svg>
            Create Paste
          </button>
        </div>
      </form>

      {/* Security notice */}
      <div className="border border-border rounded p-3 bg-panel flex items-start gap-3 text-xs text-text-muted font-mono">
        <span className="text-green-dim shrink-0 mt-0.5" aria-hidden="true">🔒</span>
        <div>
          <span className="text-text-secondary">Local storage only.</span>{' '}
          Your paste is stored in this browser's localStorage. No server, no telemetry, no ads.
          Pastes are automatically purged when they expire.
        </div>
      </div>
    </main>
  )
}

export default CreatePaste

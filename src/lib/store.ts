/**
 * PastePad storage layer — all paste data lives in localStorage.
 * localStorage key: pastepad_v1_{id}
 * Index key:        pastepad_v1_index   (string[])
 *
 * XSS mitigation:
 *  - We NEVER eval paste content.
 *  - We render paste content in a <pre> with textContent, never innerHTML.
 *  - Paste IDs are nanoid hex — no injection surface.
 */

import type { Paste, CreatePastePayload, ExpiryOption, SyntaxLang } from '../types'

const NS = 'pastepad_v1'
const INDEX_KEY = `${NS}_index`

// ─── ID generation ──────────────────────────────────────────────────────────
function generateId(): string {
  const arr = new Uint8Array(8)
  crypto.getRandomValues(arr)
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('')
}

// ─── Expiry helpers ──────────────────────────────────────────────────────────
const EXPIRY_MS: Record<ExpiryOption, number | null> = {
  '1h':   3_600_000,
  '24h':  86_400_000,
  '7d':   604_800_000,
  '30d':  2_592_000_000,
  'never': null,
}

function expiresAt(opt: ExpiryOption): number | null {
  const ms = EXPIRY_MS[opt]
  return ms === null ? null : Date.now() + ms
}

// ─── Index ───────────────────────────────────────────────────────────────────
function getIndex(): string[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed as string[] : []
  } catch { return [] }
}

function setIndex(ids: string[]): void {
  localStorage.setItem(INDEX_KEY, JSON.stringify(ids))
}

// ─── CRUD ────────────────────────────────────────────────────────────────────
export function createPaste(payload: CreatePastePayload): Paste {
  const id = generateId()
  const paste: Paste = {
    id,
    content:      payload.content,
    lang:         payload.lang,
    title:        payload.title.trim() || 'Untitled',
    createdAt:    Date.now(),
    expiresAt:    expiresAt(payload.expiry),
    views:        0,
    burnAfterRead: payload.burnAfterRead,
  }
  localStorage.setItem(`${NS}_${id}`, JSON.stringify(paste))
  const idx = getIndex()
  idx.unshift(id)
  setIndex(idx)
  return paste
}

export function getPaste(id: string): Paste | null {
  try {
    // Validate id is safe hex only — no path traversal
    if (!/^[0-9a-f]{16}$/.test(id)) return null
    const raw = localStorage.getItem(`${NS}_${id}`)
    if (!raw) return null
    const paste = JSON.parse(raw) as Paste
    // Check expiry
    if (paste.expiresAt !== null && Date.now() > paste.expiresAt) {
      deletePaste(id)
      return null
    }
    // Increment view count
    paste.views += 1
    localStorage.setItem(`${NS}_${id}`, JSON.stringify(paste))
    // Burn after read
    if (paste.burnAfterRead && paste.views > 1) {
      deletePaste(id)
    }
    return paste
  } catch { return null }
}

export function deletePaste(id: string): void {
  if (!/^[0-9a-f]{16}$/.test(id)) return
  localStorage.removeItem(`${NS}_${id}`)
  setIndex(getIndex().filter(i => i !== id))
}

export function listPastes(): Paste[] {
  const index = getIndex()
  const pastes: Paste[] = []
  const stale: string[] = []

  for (const id of index) {
    try {
      const raw = localStorage.getItem(`${NS}_${id}`)
      if (!raw) { stale.push(id); continue }
      const paste = JSON.parse(raw) as Paste
      if (paste.expiresAt !== null && Date.now() > paste.expiresAt) {
        stale.push(id)
        localStorage.removeItem(`${NS}_${id}`)
        continue
      }
      pastes.push(paste)
    } catch { stale.push(id) }
  }

  if (stale.length > 0) setIndex(index.filter(i => !stale.includes(i)))
  return pastes
}

export function storageUsedBytes(): number {
  let total = 0
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k?.startsWith(NS)) continue
    const v = localStorage.getItem(k) ?? ''
    total += k.length + v.length
  }
  return total * 2 // UTF-16 chars
}

export function formatExpiry(expiresAt: number | null): string {
  if (expiresAt === null) return 'Never'
  const diff = expiresAt - Date.now()
  if (diff <= 0) return 'Expired'
  const s = Math.floor(diff / 1000)
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

export const LANG_LABELS: Record<string, string> = {
  plain: 'Plain Text', javascript: 'JavaScript', typescript: 'TypeScript',
  python: 'Python', bash: 'Bash / Shell', json: 'JSON',
  html: 'HTML', css: 'CSS', sql: 'SQL', markdown: 'Markdown',
  rust: 'Rust', go: 'Go', yaml: 'YAML',
}

export const EXPIRY_LABELS: Record<ExpiryOption, string> = {
  '1h': '1 Hour', '24h': '24 Hours', '7d': '7 Days', '30d': '30 Days', never: 'Never',
}

export const SUPPORTED_LANGS: SyntaxLang[] = Object.keys(LANG_LABELS) as SyntaxLang[]
export const EXPIRY_OPTIONS: ExpiryOption[] = ['1h', '24h', '7d', '30d', 'never']

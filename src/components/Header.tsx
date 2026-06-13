import type { FC } from 'react'

interface HeaderProps {
  onNew: () => void
  onHistory: () => void
  view: 'create' | 'view' | 'history'
}

const Header: FC<HeaderProps> = ({ onNew, onHistory, view }) => (
  <header className="scanline-header border-b border-border sticky top-0 z-50 bg-bg/95 backdrop-blur-sm">
    <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
      {/* Logo */}
      <button
        onClick={onNew}
        className="flex items-center gap-2 group select-none cursor-pointer bg-transparent border-0 p-0"
        aria-label="PastePad home"
      >
        <span className="text-green-base font-mono font-bold text-lg leading-none">&gt;_</span>
        <span className="text-text-primary font-mono font-semibold text-base tracking-tight group-hover:text-green-base transition-colors">
          PastePad
        </span>
        <span className="text-text-muted text-xs font-mono hidden sm:inline">// secure paste</span>
      </button>

      {/* Nav actions */}
      <nav className="flex items-center gap-2" aria-label="Main navigation">
        <button
          onClick={onNew}
          className={`btn-ghost text-xs px-3 py-1.5 ${view === 'create' ? 'border-green-dim text-green-base' : ''}`}
          aria-current={view === 'create' ? 'page' : undefined}
        >
          + New
        </button>
        <button
          onClick={onHistory}
          className={`btn-ghost text-xs px-3 py-1.5 ${view === 'history' ? 'border-green-dim text-green-base' : ''}`}
          aria-current={view === 'history' ? 'page' : undefined}
        >
          History
        </button>
      </nav>
    </div>
  </header>
)

export default Header

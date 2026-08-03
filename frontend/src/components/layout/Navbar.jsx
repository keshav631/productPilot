import { Link } from 'react-router-dom'
import Logo from '../common/Logo'
import Button from '../ui/Button'

function Navbar({ onMenuClick, userName, userEmail, onLogout }) {
  const initial = (userName || userEmail || 'U').charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/80 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-neutral-100 hover:text-ink lg:hidden"
            aria-label="Open sidebar"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>
          <Logo to="/dashboard" size="sm" />
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-medium text-ink">{userName || 'User'}</p>
              <p className="text-xs text-ink-subtle">{userEmail}</p>
            </div>
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-sm font-semibold text-ink"
              aria-hidden
            >
              {initial}
            </div>
          </div>
          {onLogout && (
            <Button variant="ghost" size="sm" onClick={onLogout}>
              Logout
            </Button>
          )}
          <Link to="/" className="sm:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-sm font-semibold text-ink">
              {initial}
            </div>
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Navbar

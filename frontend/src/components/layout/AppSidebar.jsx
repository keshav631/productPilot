import { NavLink } from 'react-router-dom'

const items = [
  { label: 'Dashboard', to: '/dashboard', disabled: false },
  { label: 'Projects', to: '/dashboard', disabled: false },
  { label: 'Reports', to: '#', disabled: true },
  { label: 'Settings', to: '#', disabled: true },
]

function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px] transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4 lg:hidden">
          <span className="font-display text-sm font-semibold text-ink">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-neutral-100"
            aria-label="Close sidebar"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {items.map((item) =>
            item.disabled ? (
              <span
                key={item.label}
                className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2.5 text-sm text-neutral-400"
                title="Coming soon"
              >
                {item.label}
                <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-neutral-400">
                  Soon
                </span>
              </span>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-neutral-100 text-ink'
                      : 'text-ink-muted hover:bg-neutral-50 hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="border-t border-border p-4">
          <p className="text-xs text-ink-subtle">ProductPilot</p>
          <p className="mt-0.5 text-xs text-neutral-400">AI Product Manager</p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar

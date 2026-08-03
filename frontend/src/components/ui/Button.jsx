const variants = {
  primary:
    'bg-ink text-white hover:bg-neutral-800 focus-visible:ring-ink disabled:bg-neutral-400',
  secondary:
    'bg-white text-ink border border-border hover:bg-surface-muted focus-visible:ring-neutral-400',
  accent:
    'bg-accent text-white hover:bg-accent-hover focus-visible:ring-accent disabled:bg-blue-300',
  ghost:
    'bg-transparent text-ink-muted hover:bg-neutral-100 hover:text-ink focus-visible:ring-neutral-300',
}

const sizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
}

function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button

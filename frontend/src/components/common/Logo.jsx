import { Link } from 'react-router-dom'

function Logo({ to = '/', size = 'md', className = '' }) {
  const sizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  }

  const markSizes = {
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-7 w-7 text-xs',
    lg: 'h-8 w-8 text-sm',
  }

  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 font-display font-semibold tracking-tight text-ink transition-opacity hover:opacity-80 ${sizes[size]} ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center rounded-lg bg-ink font-bold text-white ${markSizes[size]}`}
      >
        P
      </span>
      ProductPilot
    </Link>
  )
}

export default Logo

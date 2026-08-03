function Badge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-neutral-100 text-ink-muted',
    accent: 'bg-accent-soft text-accent',
    success: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export default Badge

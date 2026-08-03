function RequirementList({ items = [], variant = 'check' }) {
  if (!items.length) {
    return <p className="text-sm text-ink-subtle">No items</p>
  }

  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex gap-3 rounded-xl border border-border/80 bg-surface-muted/70 px-3.5 py-3 text-sm leading-relaxed text-ink-muted"
        >
          <span
            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
              variant === 'check'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-neutral-100 text-ink'
            }`}
          >
            {variant === 'check' ? '✓' : index + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export default RequirementList

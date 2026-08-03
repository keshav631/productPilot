function SectionHeader({ icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-sm text-ink">
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-sm text-ink-subtle">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

export default SectionHeader

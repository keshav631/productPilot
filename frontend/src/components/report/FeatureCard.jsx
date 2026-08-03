const priorityStyles = {
  High: 'bg-red-50 text-red-700 border-red-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

function FeatureCard({ feature }) {
  const tone = priorityStyles[feature.priority] || priorityStyles.Medium

  return (
    <div className="rounded-2xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-display text-base font-semibold text-ink">
          {feature.name}
        </h4>
        <span
          className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${tone}`}
        >
          {feature.priority}
        </span>
      </div>
      {feature.description && (
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {feature.description}
        </p>
      )}
    </div>
  )
}

export default FeatureCard

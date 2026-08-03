function AudienceCard({ audience }) {
  return (
    <div className="rounded-2xl border border-border bg-surface-muted p-4 transition-colors duration-200 hover:bg-white sm:p-5">
      <h4 className="font-display text-base font-semibold text-ink">
        {audience.name}
      </h4>
      {audience.description && (
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {audience.description}
        </p>
      )}

      {audience.painPoints?.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Pain Points
          </p>
          <ul className="mt-2 space-y-1.5">
            {audience.painPoints.map((point, index) => (
              <li
                key={`${point}-${index}`}
                className="flex gap-2 text-sm text-ink-muted"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {audience.goals?.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Goals
          </p>
          <ul className="mt-2 space-y-1.5">
            {audience.goals.map((goal, index) => (
              <li
                key={`${goal}-${index}`}
                className="flex gap-2 text-sm text-ink-muted"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default AudienceCard

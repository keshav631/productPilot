function RoadmapTimeline({ phases = [] }) {
  if (!phases.length) {
    return <p className="text-sm text-ink-subtle">No roadmap phases</p>
  }

  return (
    <div className="relative space-y-5 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-gradient-to-b before:from-border before:via-border before:to-transparent">
      {phases.map((phase, index) => (
        <div key={`${phase.phase}-${index}`} className="relative pl-10">
          <span className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-xs font-semibold text-ink shadow-sm">
            {index + 1}
          </span>
          <div className="rounded-2xl border border-border bg-gradient-to-br from-white to-neutral-50 p-4 sm:p-5">
            <h4 className="font-display text-base font-semibold text-ink">
              {phase.phase}
            </h4>
            <ul className="mt-3 space-y-2">
              {(phase.tasks || []).map((task, taskIndex) => (
                <li
                  key={`${task}-${taskIndex}`}
                  className="flex gap-2 text-sm text-ink-muted"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>
          {index < phases.length - 1 && (
            <div className="ml-[-2px] mt-3 hidden text-xs font-medium uppercase tracking-wider text-ink-subtle sm:block">
              ↓
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default RoadmapTimeline

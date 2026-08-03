import Card from '../ui/Card'

function SkeletonBlock({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-neutral-200/70 ${className}`}
    />
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <Card>
        <div className="flex items-center gap-3">
          <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-ink border-t-transparent" />
          <p className="text-sm font-medium text-ink">Generating Product Plan...</p>
        </div>
      </Card>

      {[1, 2, 3].map((item) => (
        <Card key={item}>
          <div className="flex items-start gap-3">
            <SkeletonBlock className="h-9 w-9 rounded-xl" />
            <div className="flex-1 space-y-3">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-4/5" />
              <SkeletonBlock className="h-4 w-3/4" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

export default SkeletonLoader

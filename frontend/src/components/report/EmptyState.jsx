import Button from '../ui/Button'
import Card from '../ui/Card'

function EmptyState({ onGenerate, generating = false }) {
  return (
    <Card className="border-dashed bg-surface-muted">
      <div className="flex flex-col items-center px-4 py-12 text-center sm:px-8">
        <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-border bg-white shadow-sm">
          <div className="absolute inset-2 rounded-2xl bg-gradient-to-br from-accent-soft to-transparent" />
          <span className="relative font-display text-2xl font-semibold text-ink">
            P
          </span>
        </div>
        <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
          No Product Plan Generated
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          Generate a structured product plan from this project idea — including
          audience, features, MVP scope, and roadmap.
        </p>
        <Button className="mt-6" onClick={onGenerate} disabled={generating}>
          {generating ? 'Generating Product Plan...' : 'Generate Product Plan'}
        </Button>
      </div>
    </Card>
  )
}

export default EmptyState

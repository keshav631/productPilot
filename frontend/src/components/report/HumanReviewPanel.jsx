import { useState } from 'react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Textarea from '../ui/Textarea'

function HumanReviewPanel({ onApprove, onRequestChanges, submitting }) {
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  async function handleRequestChanges() {
    const trimmed = feedback.trim()
    if (!trimmed) {
      setError('Describe what you would like changed before requesting changes.')
      return
    }
    setError('')
    await onRequestChanges(trimmed)
    setFeedback('')
  }

  async function handleApprove() {
    setError('')
    await onApprove()
  }

  return (
    <Card className="border-accent/30 bg-accent-soft/40">
      <h3 className="font-display text-lg font-semibold text-ink">Human Review</h3>
      <p className="mt-1 text-sm text-ink-muted">
        Review the generated plan above. Approve it, or describe what should change -
        only the affected sections will be regenerated.
      </p>

      <div className="mt-4 space-y-3">
        <Textarea
          id="human-feedback"
          label="What would you like to change?"
          rows={3}
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          placeholder="e.g. Target experienced software engineers instead of freshers."
          disabled={submitting}
        />

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleRequestChanges} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Request Changes'}
          </Button>
          <Button variant="accent" onClick={handleApprove} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Approve Report'}
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default HumanReviewPanel

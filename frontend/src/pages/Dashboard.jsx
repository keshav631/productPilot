import { useCallback, useEffect, useState } from 'react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import SectionTitle from '../components/ui/SectionTitle'
import Textarea from '../components/ui/Textarea'
import ProjectCard from '../components/projects/ProjectCard'
import ProjectFormModal from '../components/projects/ProjectFormModal'
import { sendAiMessage } from '../services/aiService'
import { createProject, getProjects } from '../services/projectService'

function Dashboard() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const [aiMessage, setAiMessage] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [aiError, setAiError] = useState('')
  const [aiSending, setAiSending] = useState(false)

  const loadProjects = useCallback(async () => {
    setError('')
    try {
      const data = await getProjects()
      setProjects(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  async function handleCreate(payload) {
    await createProject(payload)
    await loadProjects()
  }

  async function handleAiSend() {
    const message = aiMessage.trim()
    if (!message) {
      setAiError('Message is required')
      return
    }

    setAiError('')
    setAiSending(true)

    try {
      const response = await sendAiMessage(message)
      setAiResponse(response)
    } catch (err) {
      setAiResponse('')
      setAiError(err.response?.data?.message || 'AI service unavailable')
    } finally {
      setAiSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <SectionTitle
          title="Projects"
          subtitle="Create and manage your product ideas."
          className="mb-0"
        />
        <Button onClick={() => setModalOpen(true)} className="shrink-0">
          New Project
        </Button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <Card>
          <p className="text-sm text-ink-muted">Loading projects...</p>
        </Card>
      ) : projects.length === 0 ? (
        <Card className="border-dashed bg-surface-muted">
          <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
            <p className="font-display text-lg font-semibold text-ink">No projects yet</p>
            <p className="mt-1 max-w-sm text-sm text-ink-subtle">
              Start by creating your first product idea.
            </p>
            <Button className="mt-5" onClick={() => setModalOpen(true)}>
              Create your first project
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}

      <Card>
        <h3 className="font-display text-lg font-semibold text-ink">AI Service Test</h3>
        <p className="mt-1 text-sm text-ink-muted">
          Temporary test card to verify Groq connectivity through the backend.
        </p>
        <div className="mt-4 space-y-3">
          <Textarea
            id="ai-message"
            label="Message Input"
            rows={3}
            value={aiMessage}
            onChange={(event) => setAiMessage(event.target.value)}
            placeholder="Hello"
          />
          <Button onClick={handleAiSend} disabled={aiSending}>
            {aiSending ? 'Sending...' : 'Send'}
          </Button>
          {aiError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {aiError}
            </p>
          )}
          <div className="rounded-xl border border-border bg-surface-muted p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
              Response Box
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
              {aiResponse || 'AI response will appear here.'}
            </p>
          </div>
        </div>
      </Card>

      <ProjectFormModal
        open={modalOpen}
        mode="create"
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  )
}

export default Dashboard

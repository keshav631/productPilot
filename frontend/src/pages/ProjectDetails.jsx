import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import SectionTitle from '../components/ui/SectionTitle'
import EmptyState from '../components/report/EmptyState'
import SkeletonLoader from '../components/report/SkeletonLoader'
import ProductPlanReport from '../components/projects/ProductPlanReport'
import ProjectFormModal from '../components/projects/ProjectFormModal'
import {
  deleteProject,
  getProjectById,
  updateProject,
} from '../services/projectService'
import {
  generateProjectReport,
  getProjectReport,
} from '../services/reportService'

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function ProjectDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState('')

  const loadProject = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const data = await getProjectById(id)
      setProject(data)

      try {
        const existingReport = await getProjectReport(id)
        setReport(existingReport)
      } catch (reportErr) {
        if (reportErr.response?.status !== 404) {
          console.error('Failed to load report:', reportErr)
        }
        setReport(null)
      }
    } catch (err) {
      const status = err.response?.status
      if (status === 403) {
        setError('You do not have access to this project.')
      } else if (status === 404) {
        setError('Project not found.')
      } else {
        setError(err.response?.data?.message || 'Failed to load project')
      }
      setProject(null)
      setReport(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadProject()
  }, [loadProject])

  async function handleUpdate(payload) {
    const updated = await updateProject(id, payload)
    setProject(updated)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteProject(id)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project')
      setDeleteOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  async function handleGenerate() {
    setGenerateError('')
    setGenerating(true)
    try {
      const generated = await generateProjectReport(id)
      setReport(generated)
    } catch (err) {
      setGenerateError(
        err.response?.data?.message ||
          'Unable to generate product plan. Please try again.'
      )
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <p className="text-sm text-ink-muted">Loading project...</p>
      </Card>
    )
  }

  if (error && !project) {
    return (
      <Card>
        <p className="text-sm text-red-700">{error}</p>
        <Button className="mt-4" variant="secondary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </Card>
    )
  }

  const hasReport = Boolean(report?.generatedContent)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <SectionTitle
            title={project.title}
            subtitle={project.description || 'No description'}
            className="mb-0"
          />
          <Badge tone="accent">{project.status}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasReport && (
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? 'Generating Product Plan...' : 'Generate Product Plan'}
            </Button>
          )}
          <Button variant="secondary" onClick={() => setEditOpen(true)} disabled={generating}>
            Edit
          </Button>
          <Button variant="ghost" onClick={() => setDeleteOpen(true)} disabled={generating}>
            Delete
          </Button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <Card>
        <h3 className="text-sm font-medium text-ink">Idea</h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
          {project.idea}
        </p>
      </Card>

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
              Created
            </p>
            <p className="mt-1 text-sm text-ink">{formatDate(project.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
              Updated
            </p>
            <p className="mt-1 text-sm text-ink">{formatDate(project.updatedAt)}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        <SectionTitle
          title="Generated Product Plan"
          subtitle={
            hasReport && report.updatedAt
              ? `Last generated ${formatDate(report.updatedAt)}`
              : 'AI-generated product planning document'
          }
          className="mb-0"
        />

        {generateError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {generateError}
          </p>
        )}

        {generating ? (
          <SkeletonLoader />
        ) : hasReport ? (
          <ProductPlanReport content={report.generatedContent} />
        ) : (
          <EmptyState onGenerate={handleGenerate} generating={generating} />
        )}
      </div>

      <ProjectFormModal
        open={editOpen}
        mode="edit"
        initialValues={project}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdate}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  )
}

export default ProjectDetails

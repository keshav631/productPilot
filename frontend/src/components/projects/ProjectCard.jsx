import { Link } from 'react-router-dom'
import Badge from '../ui/Badge'
import Card from '../ui/Card'

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function ProjectCard({ project }) {
  return (
    <Link to={`/projects/${project._id}`} className="block">
      <Card className="h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
            {project.title}
          </h3>
          <Badge tone="accent">{project.status}</Badge>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {project.description || 'No description'}
        </p>
        <p className="mt-4 text-xs text-ink-subtle">
          Created {formatDate(project.createdAt)}
        </p>
      </Card>
    </Link>
  )
}

export default ProjectCard

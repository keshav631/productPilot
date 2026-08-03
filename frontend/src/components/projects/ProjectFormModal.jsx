import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Modal from '../ui/Modal'
import Textarea from '../ui/Textarea'

const emptyForm = {
  title: '',
  description: '',
  idea: '',
}

function ProjectFormModal({ open, mode = 'create', initialValues, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setSubmitting(false)
    setForm({
      title: initialValues?.title || '',
      description: initialValues?.description || '',
      idea: initialValues?.idea || '',
    })
  }, [open, initialValues])

  function updateField(field) {
    return (event) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.title.trim()) {
      setError('Title is required')
      return
    }

    if (!form.idea.trim()) {
      setError('Idea is required')
      return
    }

    setSubmitting(true)

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        idea: form.idea.trim(),
      })
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title={mode === 'edit' ? 'Edit Project' : 'New Project'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="project-title"
          label="Title"
          value={form.title}
          onChange={updateField('title')}
          maxLength={100}
          placeholder="Project title"
          required
        />
        <Textarea
          id="project-description"
          label="Description"
          value={form.description}
          onChange={updateField('description')}
          maxLength={500}
          rows={3}
          placeholder="Optional short description"
        />
        <Textarea
          id="project-idea"
          label="Idea"
          value={form.idea}
          onChange={updateField('idea')}
          maxLength={3000}
          rows={5}
          placeholder="Describe your product idea"
          required
        />

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting
              ? mode === 'edit'
                ? 'Saving...'
                : 'Creating...'
              : mode === 'edit'
                ? 'Save'
                : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default ProjectFormModal

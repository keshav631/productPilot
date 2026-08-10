const Project = require('../models/Project')
const Report = require('../models/Report')
const { PROJECT_STATUSES } = require('../models/Project')

function sendError(res, status, message) {
  return res.status(status).json({ success: false, message })
}

function validateProjectInput(body, { partial = false } = {}) {
  const errors = []
  const data = {}

  if (!partial || body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title) {
      errors.push('Title is required')
    } else if (title.length > 100) {
      errors.push('Title cannot exceed 100 characters')
    } else {
      data.title = title
    }
  }

  if (!partial || body.description !== undefined) {
    const description =
      typeof body.description === 'string' ? body.description.trim() : ''
    if (description.length > 500) {
      errors.push('Description cannot exceed 500 characters')
    } else {
      data.description = description
    }
  }

  if (!partial || body.idea !== undefined) {
    const idea = typeof body.idea === 'string' ? body.idea.trim() : ''
    if (!idea) {
      errors.push('Idea is required')
    } else if (idea.length > 3000) {
      errors.push('Idea cannot exceed 3000 characters')
    } else {
      data.idea = idea
    }
  }

  if (body.status !== undefined) {
    if (!PROJECT_STATUSES.includes(body.status)) {
      errors.push('Invalid status')
    } else {
      data.status = body.status
    }
  }

  return { errors, data }
}

async function findOwnedProject(id, userId) {
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return { error: { status: 404, message: 'Project not found' } }
  }

  const project = await Project.findById(id)

  if (!project) {
    return { error: { status: 404, message: 'Project not found' } }
  }

  if (project.createdBy.toString() !== userId.toString()) {
    return { error: { status: 403, message: 'Forbidden' } }
  }

  return { project }
}

async function createProject(req, res) {
  try {
    const { errors, data } = validateProjectInput(req.body)

    if (errors.length) {
      return sendError(res, 400, errors[0])
    }

    const project = await Project.create({
      ...data,
      createdBy: req.user._id,
    })

    return res.status(201).json({ success: true, project })
  } catch (error) {
    console.error('Create project error:', error.message)
    return sendError(res, 500, 'Failed to create project')
  }
}

async function getProjects(req, res) {
  try {
    const projects = await Project.find({ createdBy: req.user._id }).sort({
      createdAt: -1,
    })

    return res.json({ success: true, projects })
  } catch (error) {
    console.error('Get projects error:', error.message)
    return sendError(res, 500, 'Failed to fetch projects')
  }
}

async function getProjectById(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    return res.json({ success: true, project: result.project })
  } catch (error) {
    console.error('Get project error:', error.message)
    return sendError(res, 500, 'Failed to fetch project')
  }
}

async function updateProject(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    const { errors, data } = validateProjectInput(req.body, { partial: true })

    if (errors.length) {
      return sendError(res, 400, errors[0])
    }

    if (Object.keys(data).length === 0) {
      return sendError(res, 400, 'No valid fields to update')
    }

    Object.assign(result.project, data)
    await result.project.save()

    return res.json({ success: true, project: result.project })
  } catch (error) {
    console.error('Update project error:', error.message)
    return sendError(res, 500, 'Failed to update project')
  }
}

async function deleteProject(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    // Step 8: a project can now have multiple report versions - delete all
    // of them, not just one, or old versions would be orphaned.
    await Report.deleteMany({ projectId: result.project._id })
    await result.project.deleteOne()

    return res.json({
      success: true,
      message: 'Project deleted successfully',
    })
  } catch (error) {
    console.error('Delete project error:', error.message)
    return sendError(res, 500, 'Failed to delete project')
  }
}

module.exports = {
  findOwnedProject,
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
}

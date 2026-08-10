const express = require('express')
const { authMiddleware } = require('../middleware/auth.middleware')
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/project.controller')
const {
  generateProjectReport,
  getProjectReport,
  submitFeedback,
} = require('../controllers/report.controller')

const router = express.Router()

router.use(authMiddleware)

router.post('/', createProject)
router.get('/', getProjects)
router.post('/:id/generate', generateProjectReport)
router.get('/:id/report', getProjectReport)
router.post('/:id/feedback', submitFeedback)
router.get('/:id', getProjectById)
router.patch('/:id', updateProject)
router.delete('/:id', deleteProject)

module.exports = router

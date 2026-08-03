const express = require('express')
const authRoutes = require('./auth.routes')
const projectRoutes = require('./project.routes')
const aiRoutes = require('./ai.routes')

const router = express.Router()

router.get('/', (req, res) => {
  res.json({ message: 'Backend Running' })
})

router.get('/health', (req, res) => {
  res.json({ status: 'OK' })
})

router.use('/api/auth', authRoutes)
router.use('/api/projects', projectRoutes)
router.use('/api/ai', aiRoutes)

module.exports = router

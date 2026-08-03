const express = require('express')
const { verifyAuth, getMe } = require('../controllers/auth.controller')
const { authMiddleware } = require('../middleware/auth.middleware')

const router = express.Router()

router.post('/verify', verifyAuth)
router.get('/me', authMiddleware, getMe)

module.exports = router

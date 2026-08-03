const { sendMessage } = require('../services/ai.service')

async function chat(req, res) {
  try {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : ''

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      })
    }

    const data = await sendMessage(message)
    return res.json({ response: data.response })
  } catch (error) {
    console.error('AI chat error:', error.response?.data || error.message)
    return res.status(503).json({
      success: false,
      message: 'AI service unavailable',
    })
  }
}

module.exports = { chat }

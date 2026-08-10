const axios = require('axios')

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000'

async function sendMessage(message) {
  const response = await axios.post(
    `${AI_SERVICE_URL}/chat`,
    { message },
    {
      timeout: 60000,
      headers: { 'Content-Type': 'application/json' },
    }
  )
  return response.data
}

async function generateProductPlan(idea) {
  const response = await axios.post(
    `${AI_SERVICE_URL}/generate-product-plan`,
    { idea },
    {
      timeout: 120000,
      headers: { 'Content-Type': 'application/json' },
    }
  )
  // Step 8: AI response now also carries thread_id/status/revision_count
  // for the HITL workflow, on top of the existing { report, review } shape.
  return response.data
}

async function resumeProductPlan(threadId, decision, feedback) {
  const response = await axios.post(
    `${AI_SERVICE_URL}/resume-product-plan`,
    { thread_id: threadId, decision, feedback },
    {
      timeout: 120000,
      headers: { 'Content-Type': 'application/json' },
    }
  )
  return response.data
}

module.exports = { sendMessage, generateProductPlan, resumeProductPlan }

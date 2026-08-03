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
  const data = response.data
  // Step 6.2 AI response wraps plan as { report, review }; store report only.
  if (data && data.report) {
    return data.report
  }
  return data
}

module.exports = { sendMessage, generateProductPlan }

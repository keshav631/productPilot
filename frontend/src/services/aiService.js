import api from './api'

export async function sendAiMessage(message) {
  const response = await api.post('/api/ai/chat', { message })
  return response.data.response
}

import axios from 'axios'
import { auth } from '../firebase/firebase'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
})

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser
  if (user) {
    const idToken = await user.getIdToken()
    config.headers.Authorization = `Bearer ${idToken}`
  }
  return config
})

export async function verifyToken(idToken, profile = {}) {
  const response = await api.post('/api/auth/verify', profile, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  })
  return response.data.user
}

export async function fetchCurrentUser(idToken) {
  const response = await api.get('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  })
  return response.data.user
}

export default api

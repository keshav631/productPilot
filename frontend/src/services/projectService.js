import api from './api'

export async function getProjects() {
  const response = await api.get('/api/projects')
  return response.data.projects
}

export async function getProjectById(id) {
  const response = await api.get(`/api/projects/${id}`)
  return response.data.project
}

export async function createProject(payload) {
  const response = await api.post('/api/projects', payload)
  return response.data.project
}

export async function updateProject(id, payload) {
  const response = await api.patch(`/api/projects/${id}`, payload)
  return response.data.project
}

export async function deleteProject(id) {
  const response = await api.delete(`/api/projects/${id}`)
  return response.data
}

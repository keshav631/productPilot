import api from './api'

export async function generateProjectReport(projectId) {
  const response = await api.post(`/api/projects/${projectId}/generate`)
  return response.data.report
}

export async function getProjectReport(projectId) {
  const response = await api.get(`/api/projects/${projectId}/report`)
  return response.data.report
}

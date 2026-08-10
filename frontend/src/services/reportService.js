import api from './api'

export async function generateProjectReport(projectId) {
  const response = await api.post(`/api/projects/${projectId}/generate`)
  return response.data
}

export async function getProjectReport(projectId, version) {
  const response = await api.get(`/api/projects/${projectId}/report`, {
    params: version ? { version } : undefined,
  })
  return response.data
}

export async function submitReportFeedback(projectId, decision, feedback) {
  const response = await api.post(`/api/projects/${projectId}/feedback`, {
    decision,
    feedback,
  })
  return response.data
}

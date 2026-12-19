import { supabase } from '../lib/supabase'
const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export async function request(path, options = {}) {
  const { data } = await supabase?.auth.getSession() || {}
  const token = data?.session?.access_token
  if (!token) throw new Error('Your session has expired. Please sign in again.')
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${token}`, ...(data.session.provider_token ? { 'X-GitHub-Token': data.session.provider_token } : {}), ...options.headers }
  const response = await fetch(`${base}${path}`, { ...options, headers })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.message || `Request failed (${response.status})`)
  return body.data ?? body
}
const json = (method, body) => ({ method, body: JSON.stringify(body) })
export const api = {
  dashboard: () => request('/dashboard'), projects: (params = '') => request(`/projects?limit=100${params}`), project: id => request(`/projects/${id}`), createProject: body => request('/projects', json('POST', body)), updateProject: (id, body) => request(`/projects/${id}`, json('PUT', body)), archiveProject: id => request(`/projects/${id}`, { method: 'DELETE' }),
  dna: id => request(`/dna/${id}`), saveDna: (id, body) => request(`/dna/${id}`, json('PUT', body)), draftDna: body => request('/dna/draft', json('POST', body)),
  githubProfile: () => request('/github/profile'), githubRepositories: () => request('/github/repositories'),
  similarityPreview: dna => request('/similarity/preview', json('POST', { dna })),
  similarity: id => request(`/similarity/${id}`), assess: id => request(`/revivals/${id}/assess`, { method: 'POST' }), revivals: id => request(`/revivals/${id}`), updateTask: (revivalId, taskId, body) => request(`/revivals/${revivalId}/tasks/${taskId}`, json('PATCH', body)),
  timeline: id => request(`/timeline/${id}`), addTimeline: (id, body) => request(`/timeline/${id}`, json('POST', body)), profile: () => request('/users/me'), updateProfile: body => request('/users/me', json('PATCH', body)), githubConnection: () => request('/users/me/github')
}
export const unwrapList = value => Array.isArray(value) ? value : value?.items || value?.matches || value?.data || []

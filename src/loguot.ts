import { api } from '@/api'

export const logout = async () => {
  const token = localStorage.getItem('refresh_token')

  try {
    await api.post('/auth/logout', { refresh_token: token })
  } catch {
    console.log('Logout request failed')
  }

  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('tasks-store')
  window.location.href = '/login'
}
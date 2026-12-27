import axios from 'axios'
import { useEffect, useState } from 'react'

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1'

export const api = axios.create({ baseURL: baseURL })

export const saveTokens = (data: any) => {
  localStorage.setItem('access_token', data.access_token)
  localStorage.setItem('refresh_token', data.refresh_token)
}

export const errorText = (error: any) => {
  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error.message
  }

  return 'Request failed'
}

api.interceptors.request.use((request) => {
  const token = localStorage.getItem('access_token')

  if (token) {
    request.headers.Authorization = 'Bearer ' + token
  }

  return request
})

const refreshTokens = async () => {
  const token = localStorage.getItem('refresh_token')
  const response = await axios.post(baseURL + '/auth/refresh', { refresh_token: token })
  saveTokens(response.data)
}

let refreshing: any = null

api.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const request = error.config

    if (!error.response || error.response.status !== 401) {
      throw error
    }

    if (request.url === '/auth/login' || request.retried) {
      throw error
    }

    request.retried = true

    if (refreshing === null) {
      refreshing = refreshTokens()
    }

    try {
      await refreshing
    } catch {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/login'
      throw error
    }

    refreshing = null

    return api(request)
  }
)

export const useData = (url: string) => {
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')

  const reload = async () => {
    try {
      const response = await api.get(url)
      setData(response.data)
      setError('')
    } catch (error) {
      setError(errorText(error))
    }
  }

  useEffect(() => {
    reload()
  }, [url])

  return { data, error, reload }
}
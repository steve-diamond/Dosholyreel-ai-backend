import axios from 'axios'

export const adminApi = axios.create({
  baseURL: process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001/api',
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
})

adminApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // Clear auth and redirect
      if (typeof window !== 'undefined') {
        localStorage.removeItem('admin-auth')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

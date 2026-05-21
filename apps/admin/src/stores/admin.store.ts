import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { adminApi } from '@/lib/api'

interface AdminState {
  isAuthenticated: boolean
  token: string | null
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      isLoading: false,
      error: null,

      async login(email, password) {
        set({ isLoading: true, error: null })
        try {
          const res = await adminApi.post<{ token: string; user: { role: string } }>(
            '/auth/login',
            { email, password }
          )
          if (res.data.user.role !== 'admin' && res.data.user.role !== 'super_admin') {
            throw new Error('Access denied: admin role required')
          }
          set({ isAuthenticated: true, token: res.data.token, isLoading: false })
          adminApi.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Login failed'
          set({ isLoading: false, error: message })
          throw err
        }
      },

      logout() {
        set({ isAuthenticated: false, token: null })
        delete adminApi.defaults.headers.common['Authorization']
      },
    }),
    {
      name: 'admin-auth',
      partialize: (s) => ({ isAuthenticated: s.isAuthenticated, token: s.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          adminApi.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
        }
      },
    }
  )
)

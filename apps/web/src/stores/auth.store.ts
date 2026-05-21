import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  avatar?: string
  role: string
  subscriptionTier: string
}

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  setUser: (user: User) => void
  setToken: (token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setAuth: (user, token) => {
        sessionStorage.setItem('access_token', token)
        set({ user, accessToken: token, isAuthenticated: true })
      },
      setUser: (user) => set({ user }),
      setToken: (token) => {
        sessionStorage.setItem('access_token', token)
        set({ accessToken: token })
      },
      logout: () => {
        sessionStorage.removeItem('access_token')
        set({ user: null, accessToken: null, isAuthenticated: false })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)

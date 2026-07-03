'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import api from '@/lib/api'

interface AuthUser {
  id: string
  name: string
  email: string
  currency: string
  avatar?: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, currency?: string) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<AuthUser>) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load persisted session on mount — validate token with the server
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = localStorage.getItem('finora_token')
        const storedUser = localStorage.getItem('finora_user')
        if (!storedToken || !storedUser) { setIsLoading(false); return }

        // Set token first so the axios interceptor can attach it
        setToken(storedToken)

        // Validate the token is still valid with the server
        const res = await api.get('/api/auth/me')
        const serverUser = res.data.user as AuthUser
        setUser(serverUser)
        // Refresh the localStorage user with the latest data from server
        localStorage.setItem('finora_user', JSON.stringify(serverUser))
      } catch {
        // Token is expired or invalid — silently clear session
        localStorage.removeItem('finora_token')
        localStorage.removeItem('finora_user')
        setToken(null)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }
    restoreSession()
  }, [])

  const persist = useCallback((tok: string, usr: AuthUser) => {
    localStorage.setItem('finora_token', tok)
    localStorage.setItem('finora_user', JSON.stringify(usr))
    setToken(tok)
    setUser(usr)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password })
    persist(res.data.token, res.data.user)
  }, [persist])

  const register = useCallback(async (name: string, email: string, password: string, currency = 'INR') => {
    const res = await api.post('/api/auth/register', { name, email, password, currency })
    persist(res.data.token, res.data.user)
  }, [persist])

  const logout = useCallback(() => {
    localStorage.removeItem('finora_token')
    localStorage.removeItem('finora_user')
    setToken(null)
    setUser(null)
    window.location.href = '/login'
  }, [])

  const updateUser = useCallback((data: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = { ...prev, ...data }
      localStorage.setItem('finora_user', JSON.stringify(updated))
      return updated
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticated: !!user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}

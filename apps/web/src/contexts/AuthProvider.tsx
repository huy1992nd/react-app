import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { removeCookie, setCookie } from '../lib/cookies'
import {
  loginRequest,
  meRequest,
  readStoredToken,
  REFRESH_TOKEN_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
} from '../services/auth.service'
import type { AuthUser } from '../types/auth'
import { toAuthUser } from '../types/auth'
import { AuthContext, type AuthContextValue } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readStoredToken())
  const [user, setUser] = useState<AuthUser | null>(null)
  const [initializing, setInitializing] = useState(
    () => Boolean(readStoredToken()),
  )

  useEffect(() => {
    const stored = readStoredToken()
    if (!stored) {
      return
    }
    let cancelled = false
    meRequest(stored)
      .then((nextUser) => {
        if (!cancelled) {
          setUser(nextUser)
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          removeCookie(REFRESH_TOKEN_STORAGE_KEY)
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setInitializing(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const data = await loginRequest(email, password)
    const nextUser = toAuthUser(data.user)
    localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token)
    setCookie(REFRESH_TOKEN_STORAGE_KEY, data.refresh_token)
    setToken(data.access_token)
    setUser(nextUser)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    removeCookie(REFRESH_TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      initializing,
      login,
      logout,
    }),
    [user, token, initializing, login, logout],
  )

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

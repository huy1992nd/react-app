import { useContext } from 'react'
import { AuthContext, type AuthContextValue } from '../contexts/auth-context'

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth chỉ dùng bên trong AuthProvider')
  }
  return ctx
}

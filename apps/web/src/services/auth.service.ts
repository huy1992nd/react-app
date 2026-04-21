import {
  ACCESS_TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
} from '../config/token-keys'
import { apiJson } from '../lib/api/client'
import type { AuthUser, LoginResponse, MeResponse } from '../types/auth'
import { toAuthUser } from '../types/auth'

export const TOKEN_STORAGE_KEY = ACCESS_TOKEN_STORAGE_KEY
export { REFRESH_TOKEN_STORAGE_KEY }

export function readStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return apiJson<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function meRequest(accessToken: string): Promise<AuthUser> {
  const raw = await apiJson<MeResponse>('/auth/me', {
    method: 'GET',
    accessToken,
  })
  return toAuthUser(raw)
}

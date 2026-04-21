export type AuthUser = {
  id: string
  email: string
  roles: string[]
  permissions: string[]
}

export type LoginResponse = {
  access_token: string
  refresh_token: string
  user: {
    id: string
    email: string
    roles: string[]
    permissions: string[]
  }
}

export type MeResponse = {
  userId: string
  email: string
  roles: string[]
  permissions: string[]
}

/** Chuẩn hoá user từ login (/auth/me trả userId thay vì id). */
export function toAuthUser(raw: {
  id?: string
  userId?: string
  email: string
  roles: string[]
  permissions: string[]
}): AuthUser {
  const id = raw.id ?? raw.userId
  if (!id) {
    throw new Error('Invalid user payload')
  }
  return {
    id,
    email: raw.email,
    roles: raw.roles,
    permissions: raw.permissions,
  }
}

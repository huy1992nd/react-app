import { getApiBaseUrl } from '../../config/env'
import {
  ACCESS_TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
} from '../../config/token-keys'
import { getCookie, removeCookie, setCookie } from '../cookies'

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, message: string, body: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

function parseErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== 'object') {
    return fallback
  }
  const msg = (body as { message?: unknown }).message
  if (typeof msg === 'string') {
    return msg
  }
  if (Array.isArray(msg)) {
    return msg.map(String).join(', ')
  }
  return fallback
}

async function readResponseJson(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) {
    return null
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

type ApiJsonOptions = RequestInit & {
  accessToken?: string | null
  /** Không gắn Bearer; dùng cho POST /auth/refresh */
  skipAuthorization?: boolean
  /**
   * Bỏ qua thử refresh khi 401 (tránh đệ quy khi chính request đó là refresh).
   */
  skipRefreshOn401?: boolean
}

function isAuthRefreshPath(path: string): boolean {
  const p = path.startsWith('/') ? path : `/${path}`
  return p === '/auth/refresh'
}

export async function apiJson<T>(
  path: string,
  options: ApiJsonOptions = {},
): Promise<T> {
  const { accessToken, skipAuthorization, skipRefreshOn401, ...init } =
    options
  const base = getApiBaseUrl()
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`

  const run = async (bearer: string | null): Promise<T> => {
    const headers = new Headers(init.headers)
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    if (bearer && !skipAuthorization) {
      headers.set('Authorization', `Bearer ${bearer}`)
    }

    const res = await fetch(url, { ...init, headers })
    const data = await readResponseJson(res)

    if (!res.ok) {
      const message = parseErrorMessage(data, res.statusText)
      throw new ApiError(res.status, message, data)
    }

    return data as T
  }

  const storedAccess =
    typeof window !== 'undefined'
      ? localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
      : null
  const bearer =
    accessToken !== undefined && accessToken !== null
      ? accessToken
      : storedAccess

  try {
    return await run(bearer)
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      skipRefreshOn401 ||
      isAuthRefreshPath(path)
    ) {
      throw error
    }

    const storedRefresh =
      typeof window !== 'undefined'
        ? getCookie(REFRESH_TOKEN_STORAGE_KEY)
        : null
    if (!storedRefresh) {
      throw error
    }

    const refreshUrl = `${base}/auth/refresh`
    const refreshHeaders = new Headers()
    refreshHeaders.set('Content-Type', 'application/json')
    const refreshRes = await fetch(refreshUrl, {
      method: 'POST',
      headers: refreshHeaders,
      body: JSON.stringify({ refresh_token: storedRefresh }),
    })
    const refreshData = await readResponseJson(refreshRes)

    if (!refreshRes.ok) {
      throw error
    }

    const tokens = refreshData as {
      access_token: string
      refresh_token?: string
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, tokens.access_token)
      if (tokens.refresh_token) {
        setCookie(REFRESH_TOKEN_STORAGE_KEY, tokens.refresh_token)
      } else {
        removeCookie(REFRESH_TOKEN_STORAGE_KEY)
      }
    }

    return run(tokens.access_token)
  }
}

/**
 * Gọi API với Bearer từ localStorage; nếu 401 thì thử refresh giống `apiJson`, rồi gọi lại một lần.
 * Dùng cho stream/SSE (body không parse JSON).
 */
export async function fetchWithAuthRetry(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const base = getApiBaseUrl()
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`

  const run = async (bearer: string | null): Promise<Response> => {
    const headers = new Headers(init.headers)
    if (bearer) {
      headers.set('Authorization', `Bearer ${bearer}`)
    }
    return fetch(url, { ...init, headers })
  }

  const storedAccess =
    typeof window !== 'undefined'
      ? localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
      : null
  let res = await run(storedAccess)

  if (
    res.status !== 401 ||
    isAuthRefreshPath(path)
  ) {
    return res
  }

  const storedRefresh =
    typeof window !== 'undefined'
      ? getCookie(REFRESH_TOKEN_STORAGE_KEY)
      : null
  if (!storedRefresh) {
    return res
  }

  const refreshUrl = `${base}/auth/refresh`
  const refreshHeaders = new Headers()
  refreshHeaders.set('Content-Type', 'application/json')
  const refreshRes = await fetch(refreshUrl, {
    method: 'POST',
    headers: refreshHeaders,
    body: JSON.stringify({ refresh_token: storedRefresh }),
  })
  const refreshData = await readResponseJson(refreshRes)

  if (!refreshRes.ok) {
    return res
  }

  const tokens = refreshData as {
    access_token: string
    refresh_token?: string
  }
  if (typeof window !== 'undefined') {
    localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, tokens.access_token)
    if (tokens.refresh_token) {
      setCookie(REFRESH_TOKEN_STORAGE_KEY, tokens.refresh_token)
    } else {
      removeCookie(REFRESH_TOKEN_STORAGE_KEY)
    }
  }

  return run(tokens.access_token)
}

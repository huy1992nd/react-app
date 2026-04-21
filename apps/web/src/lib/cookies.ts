/**
 * Cookie phía client (document.cookie).
 * Lưu ý: HttpOnly chỉ đặt được từ server (Set-Cookie), không set được bằng JS.
 */

function isHttps(): boolean {
  return typeof globalThis.location !== 'undefined' &&
    globalThis.location.protocol === 'https:'
}

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') {
    return null
  }
  const prefix = `${name}=`
  const parts = document.cookie.split('; ')
  for (const part of parts) {
    if (part.startsWith(prefix)) {
      const raw = part.slice(prefix.length)
      try {
        return decodeURIComponent(raw)
      } catch {
        return raw
      }
    }
  }
  return null
}

export function setCookie(
  name: string,
  value: string,
  options: { maxAgeSec?: number } = {},
): void {
  if (typeof document === 'undefined') {
    return
  }
  const maxAge =
    options.maxAgeSec ?? 60 * 60 * 24 * 7 // 7 ngày, gần với TTL refresh JWT thường gặp
  let cookie = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax; Max-Age=${maxAge}`
  if (isHttps()) {
    cookie += '; Secure'
  }
  document.cookie = cookie
}

export function removeCookie(name: string): void {
  if (typeof document === 'undefined') {
    return
  }
  let cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
  if (isHttps()) {
    cookie += '; Secure'
  }
  document.cookie = cookie
}

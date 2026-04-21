/** Base URL API (không có dấu / cuối). */
export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
  return raw.replace(/\/$/, '')
}

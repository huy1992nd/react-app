import { apiJson, ApiError, fetchWithAuthRetry } from '../lib/api/client'
import type {
  ChatHistoryMessage,
  ConversationSummary,
} from '../types/chat-history'

const CHAT_SESSION_STORAGE_KEY = 'medassist_chat_session_id'

export function setChatSessionId(id: string): void {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(CHAT_SESSION_STORAGE_KEY, id)
  }
}

export function getOrCreateChatSessionId(): string {
  if (typeof window === 'undefined') {
    return crypto.randomUUID()
  }
  let id = sessionStorage.getItem(CHAT_SESSION_STORAGE_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(CHAT_SESSION_STORAGE_KEY, id)
  }
  return id
}

export function resetChatSessionId(): string {
  const id = crypto.randomUUID()
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(CHAT_SESSION_STORAGE_KEY, id)
  }
  return id
}

async function parseSseTokens(
  body: ReadableStream<Uint8Array>,
  onToken: (t: string) => void,
): Promise<void> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let carry = ''

  const handleFrame = (frame: string): boolean => {
    const lines = frame.split('\n')
    let eventName: string | undefined
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        const raw = line.slice(5).trimStart()
        if (eventName === 'error') {
          try {
            const j = JSON.parse(raw) as { message?: string }
            throw new Error(j.message || 'Lỗi stream')
          } catch (e) {
            if (e instanceof SyntaxError) {
              throw new Error(raw)
            }
            throw e
          }
        }
        if (raw === '[DONE]') {
          return true
        }
        try {
          const j = JSON.parse(raw) as { token?: string }
          if (typeof j.token === 'string') {
            onToken(j.token)
          }
        } catch {
          /* bỏ qua dòng không phải JSON */
        }
        eventName = undefined
      }
    }
    return false
  }

  for (;;) {
    const { done, value } = await reader.read()
    if (done) {
      break
    }
    carry += decoder.decode(value, { stream: true })
    let sep: number
    while ((sep = carry.indexOf('\n\n')) !== -1) {
      const frame = carry.slice(0, sep)
      carry = carry.slice(sep + 2)
      if (handleFrame(frame)) {
        return
      }
    }
  }
}

/**
 * Gọi Nest `POST /chat/stream` (JWT), nhận SSE token từ upstream MedAssist.
 */
export async function streamMedAssistMessage(
  sessionId: string,
  message: string,
  signal: AbortSignal,
  onToken: (token: string) => void,
): Promise<void> {
  const res = await fetchWithAuthRetry('/chat/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, message }),
    signal,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new ApiError(res.status, text, text)
  }

  if (!res.body) {
    throw new ApiError(500, 'Phản hồi không có body', null)
  }

  await parseSseTokens(res.body, onToken)
}

export async function deleteChatSession(sessionId: string): Promise<void> {
  const res = await fetchWithAuthRetry(
    `/chat/sessions/${encodeURIComponent(sessionId)}`,
    { method: 'DELETE' },
  )
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new ApiError(res.status, text, text)
  }
}

export async function listChatConversations(): Promise<ConversationSummary[]> {
  return apiJson<ConversationSummary[]>('/chat/conversations')
}

export async function createChatConversation(): Promise<{ id: string }> {
  return apiJson<{ id: string }>('/chat/conversations', { method: 'POST' })
}

export async function restoreChatConversation(
  conversationId: string,
): Promise<{ messages: ChatHistoryMessage[] }> {
  return apiJson<{ messages: ChatHistoryMessage[] }>(
    `/chat/conversations/${encodeURIComponent(conversationId)}/restore`,
    { method: 'POST' },
  )
}

export async function deleteChatConversation(
  conversationId: string,
): Promise<void> {
  await apiJson<unknown>(
    `/chat/conversations/${encodeURIComponent(conversationId)}`,
    { method: 'DELETE' },
  )
}

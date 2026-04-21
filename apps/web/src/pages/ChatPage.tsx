import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { ConversationSummary } from '../types/chat-history'
import {
  createChatConversation,
  deleteChatConversation,
  deleteChatSession,
  getOrCreateChatSessionId,
  listChatConversations,
  restoreChatConversation,
  setChatSessionId,
  streamMedAssistMessage,
} from '../services/chat.service'
import '../App.css'
import './ChatPage.css'
import './DashboardPage.css'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

function formatConvLabel(c: ConversationSummary): string {
  if (c.title?.trim()) {
    return c.title.trim()
  }
  try {
    const d = new Date(c.updatedAt)
    return `Cuộc trò chuyện · ${d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })}`
  } catch {
    return 'Cuộc trò chuyện'
  }
}

export function ChatPage() {
  const { user, logout } = useAuth()
  const [sessionId, setSessionId] = useState(() => getOrCreateChatSessionId())
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const listEndRef = useRef<HTMLDivElement | null>(null)

  const refreshList = useCallback(async () => {
    try {
      const list = await listChatConversations()
      setConversations(list)
    } catch {
      setConversations([])
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const list = await listChatConversations()
        if (cancelled) {
          return
        }
        setConversations(list)
        const sid = getOrCreateChatSessionId()
        if (list.some((c) => c.id === sid)) {
          const { messages: m } = await restoreChatConversation(sid)
          if (!cancelled) {
            setMessages(m)
          }
        }
      } catch {
        if (!cancelled) {
          setConversations([])
        }
      } finally {
        if (!cancelled) {
          setListLoading(false)
        }
      }
    }
    void init()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const stopStream = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setSending(false)
  }, [])

  const openConversation = useCallback(
    async (id: string) => {
      if (id === sessionId || sending) {
        return
      }
      stopStream()
      setError(null)
      try {
        const { messages: m } = await restoreChatConversation(id)
        setChatSessionId(id)
        setSessionId(id)
        setMessages(m)
      } catch (e: unknown) {
        const msg =
          e instanceof Error ? e.message : 'Không mở được cuộc trò chuyện.'
        setError(msg)
      }
    },
    [sessionId, sending, stopStream],
  )

  const newConversation = useCallback(async () => {
    stopStream()
    try {
      await deleteChatSession(sessionId)
    } catch {
      /* bỏ qua */
    }
    try {
      const { id } = await createChatConversation()
      setChatSessionId(id)
      setSessionId(id)
      setMessages([])
      setError(null)
      await refreshList()
    } catch (e: unknown) {
      const msg =
        e instanceof Error ? e.message : 'Không tạo được cuộc trò chuyện mới.'
      setError(msg)
    }
  }, [sessionId, stopStream, refreshList])

  const removeConversation = useCallback(
    async (id: string) => {
      if (!window.confirm('Xóa hẳn cuộc trò chuyện này?')) {
        return
      }
      try {
        await deleteChatConversation(id)
        await refreshList()
        if (id === sessionId) {
          await newConversation()
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Không xóa được.'
        setError(msg)
      }
    },
    [sessionId, refreshList, newConversation],
  )

  const send = useCallback(async () => {
    const text = input.trim()
    if (!text || sending || !sessionId) {
      return
    }
    setError(null)
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setSending(true)

    const ac = new AbortController()
    abortRef.current = ac

    let assistant = ''
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

    try {
      await streamMedAssistMessage(sessionId, text, ac.signal, (token) => {
        assistant += token
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          if (last?.role === 'assistant') {
            next[next.length - 1] = { role: 'assistant', content: assistant }
          }
          return next
        })
      })
      await refreshList()
    } catch (e: unknown) {
      if (e instanceof Error && e.name === 'AbortError') {
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          if (last?.role === 'assistant' && !last.content) {
            next.pop()
          }
          return next
        })
      } else {
        const msg =
          e instanceof Error ? e.message : 'Không gửi được tin nhắn. Thử lại sau.'
        setError(msg)
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          if (last?.role === 'assistant' && !last.content) {
            next.pop()
          }
          return next
        })
      }
    } finally {
      abortRef.current = null
      setSending(false)
    }
  }, [input, sending, sessionId, refreshList])

  return (
    <div className="dashboard chat-page">
      <header className="dash-nav">
        <div className="dash-nav__inner">
          <Link to="/" className="dash-nav__logo" aria-label="Trang chủ MedAssist">
            <span
              className="dash-nav__logo-mark dash-nav__logo-mark--health"
              aria-hidden
            />
            MedAssist
          </Link>
          <nav className="dash-nav__links chat-page__nav" aria-label="Chính">
            <Link to="/">Trang chủ</Link>
            <span className="chat-page__nav-active" aria-current="page">
              MedAssist
            </span>
          </nav>
          <div className="dash-nav__actions">
            {user ? (
              <>
                <span className="dash-nav__user" title={user.email}>
                  {user.email}
                </span>
                <button
                  type="button"
                  className="dash-nav__logout"
                  onClick={() => logout()}
                >
                  Đăng xuất
                </button>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <div className="chat-page__shell">
        <aside className="chat-page__sidebar" aria-label="Lịch sử trò chuyện">
          <div className="chat-page__sidebar-head">
            <h2 className="chat-page__sidebar-title">Hội thoại</h2>
            <button
              type="button"
              className="chat-page__sidebar-new"
              onClick={() => void newConversation()}
              disabled={sending}
            >
              + Cuộc mới
            </button>
          </div>
          {listLoading ? (
            <p className="chat-page__sidebar-loading">Đang tải…</p>
          ) : (
            <ul className="chat-page__conv-list">
              {conversations.map((c) => (
                <li
                  key={c.id}
                  className={
                    c.id === sessionId
                      ? 'chat-page__conv-item chat-page__conv-item--active'
                      : 'chat-page__conv-item'
                  }
                >
                  <button
                    type="button"
                    className="chat-page__conv-btn"
                    onClick={() => void openConversation(c.id)}
                    disabled={sending}
                  >
                    {formatConvLabel(c)}
                  </button>
                  <button
                    type="button"
                    className="chat-page__conv-del"
                    aria-label="Xóa cuộc trò chuyện"
                    onClick={() => void removeConversation(c.id)}
                    disabled={sending}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <main className="chat-page__main">
          <div className="chat-page__head">
            <div>
              <p className="dash-eyebrow">Sức khỏe</p>
              <h1 className="chat-page__title">Trợ lý MedAssist</h1>
              <p className="chat-page__sub">
                Chỉ hỗ trợ chủ đề y tế. Phản hồi không thay thế bác sĩ; trường hợp cấp cứu hãy gọi
                115.
              </p>
            </div>
          </div>

          {error ? (
            <div className="chat-page__error" role="alert">
              {error}
            </div>
          ) : null}

          <div className="chat-page__messages" role="log" aria-live="polite">
            {messages.length === 0 ? (
              <p className="chat-page__empty">
                Chọn cuộc trong cột trái hoặc bắt đầu cuộc mới — mô tả triệu chứng hoặc câu hỏi sức
                khỏe.
              </p>
            ) : null}
            <ul className="chat-page__list">
              {messages.map((m, i) => {
                const isLast = i === messages.length - 1
                const isStreamingAssistant =
                  sending && isLast && m.role === 'assistant'
                const showCaret =
                  isStreamingAssistant && Boolean(m.content.trim())
                const showTypingDots =
                  isStreamingAssistant && !m.content.trim()
                return (
                  <li
                    key={`${sessionId}-${i}-${m.role}`}
                    className={[
                      'chat-page__bubble-wrap',
                      m.role === 'user'
                        ? 'chat-page__bubble-wrap--user'
                        : 'chat-page__bubble-wrap--bot',
                    ].join(' ')}
                  >
                    <div
                      className={[
                        'chat-page__bubble',
                        m.role === 'user'
                          ? 'chat-page__bubble--user'
                          : 'chat-page__bubble--assistant',
                        isStreamingAssistant ? 'chat-page__bubble--streaming' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <span className="chat-page__bubble-label">
                        {m.role === 'user' ? 'Bạn' : 'MedAssist'}
                      </span>
                      <div className="chat-page__bubble-text">
                        {showTypingDots ? (
                          <span
                            className="chat-page__typing-dots"
                            aria-label="Đang trả lời"
                          >
                            <span className="chat-page__typing-dot" />
                            <span className="chat-page__typing-dot" />
                            <span className="chat-page__typing-dot" />
                          </span>
                        ) : (
                          <>
                            {m.content}
                            {showCaret ? (
                              <span
                                className="chat-page__stream-caret"
                                aria-hidden
                              />
                            ) : null}
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div ref={listEndRef} />
          </div>

          <div className="chat-page__composer">
            <div className="chat-page__composer-inner">
              <textarea
                className="chat-page__input"
                rows={2}
                placeholder="Nhập tin nhắn…"
                value={input}
                disabled={sending}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    void send()
                  }
                }}
              />
              <div className="chat-page__actions">
                {sending ? (
                  <button
                    type="button"
                    className="chat-page__stop"
                    onClick={stopStream}
                  >
                    Dừng
                  </button>
                ) : null}
                <button
                  type="button"
                  className="chat-page__send dash-link dash-link--primary"
                  onClick={() => void send()}
                  disabled={sending || !input.trim()}
                >
                  <span className="chat-page__send-label">Gửi</span>
                  <span className="chat-page__send-icon" aria-hidden>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

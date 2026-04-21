export type ConversationSummary = {
  id: string
  title: string | null
  updatedAt: string
}

export type ChatHistoryMessage = {
  role: 'user' | 'assistant'
  content: string
}

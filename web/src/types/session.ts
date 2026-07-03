export interface Session {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  preview: string
  messages: import('./chat').Message[]
  metadata?: Record<string, unknown>
}

export interface SessionListItem {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  preview: string
}

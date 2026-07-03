import { useCallback, useEffect } from 'react'
import { api } from '@/lib/api'
import { useSessionStore } from '@/stores/sessionStore'
import { useChatStore } from '@/stores/chatStore'

export function useSession() {
  const { sessions, activeSessionId, loading, setSessions, setActiveSession, setLoading } = useSessionStore()
  const { clearMessages, setMessages } = useChatStore()

  const loadSessions = useCallback(async () => {
    setLoading(true)
    try {
      const list = await api.sessions.list()
      setSessions(list)
    } catch {
    } finally {
      setLoading(false)
    }
  }, [setLoading, setSessions])

  const selectSession = useCallback(async (id: string) => {
    setActiveSession(id)
    try {
      const session = await api.sessions.get(id)
      setMessages(session.messages || [])
    } catch {
      clearMessages()
    }
  }, [setActiveSession, setMessages, clearMessages])

  const deleteSession = useCallback(async (id: string) => {
    try {
      await api.sessions.delete(id)
      useSessionStore.getState().removeSession(id)
      if (activeSessionId === id) {
        setActiveSession(null)
        clearMessages()
      }
    } catch {
    }
  }, [activeSessionId, setActiveSession, clearMessages])

  const newSession = useCallback(() => {
    setActiveSession(null)
    clearMessages()
  }, [setActiveSession, clearMessages])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  return { sessions, activeSessionId, loading, loadSessions, selectSession, deleteSession, newSession }
}

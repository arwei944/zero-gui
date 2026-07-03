import { useState, useCallback } from 'react'
import { api } from '@/lib/api'
import { useChatStore } from '@/stores/chatStore'
import { useSSE } from './useSSE'

export function useChat() {
  const [sending, setSending] = useState(false)
  const { currentSessionId, messages } = useChatStore()
  const { connect } = useSSE()

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || sending) return
    setSending(true)

    const { addMessage } = useChatStore.getState()
    addMessage({
      id: `user_${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    })

    try {
      const res = await api.chat.send({
        session_id: currentSessionId || undefined,
        messages: [...messages, { role: 'user', content }],
      })
      connect(res.session_id)
    } catch (err) {
      addMessage({
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `发送失败: ${err instanceof Error ? err.message : '未知错误'}`,
        timestamp: Date.now(),
      })
    } finally {
      setSending(false)
    }
  }, [currentSessionId, messages, sending, connect])

  return { sendMessage, sending }
}

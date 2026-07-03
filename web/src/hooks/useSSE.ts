import { useEffect, useRef, useCallback } from 'react'
import { api } from '@/lib/api'
import { useChatStore } from '@/stores/chatStore'
import type { ToolCall } from '@/types/chat'

export function useSSE() {
  const eventSourceRef = useRef<EventSource | null>(null)
  const {
    addMessage, addToolCall,
    updateToolCall, updateLastMessage,
    setStreaming, setSessionId, updateLastAssistantContent,
  } = useChatStore()

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }
  }, [])

  const ensureAssistantMessage = useCallback(() => {
    const state = useChatStore.getState()
    const msgs = state.messages
    if (msgs.length > 0 && msgs[msgs.length - 1].role === 'assistant') {
      return
    }
    addMessage({
      id: `assist_${Date.now()}`,
      role: 'assistant',
      content: '',
      toolCalls: [],
      timestamp: Date.now(),
    })
  }, [addMessage])

  const connect = useCallback((sid: string) => {
    disconnect()
    setSessionId(sid)
    setStreaming(true)

    const es = api.chat.stream(sid)
    eventSourceRef.current = es

    es.addEventListener('run_start', () => {
      ensureAssistantMessage()
    })

    es.addEventListener('text', (e: MessageEvent) => {
      const data = JSON.parse(e.data)
      if (data.delta) {
        ensureAssistantMessage()
        updateLastAssistantContent(data.delta)
      }
    })

    es.addEventListener('message', (e: MessageEvent) => {
      const data = JSON.parse(e.data)
      updateLastMessage((msg) => ({
        ...msg,
        content: data.content || '',
      }))
    })

    es.addEventListener('tool_call', (e: MessageEvent) => {
      const data = JSON.parse(e.data)
      ensureAssistantMessage()
      addToolCall({
        id: data.id,
        tool: data.tool || data.name,
        name: data.name || data.tool,
        args: data.args || {},
        status: data.status || 'running',
      })
    })

    es.addEventListener('tool_result', (e: MessageEvent) => {
      const data = JSON.parse(e.data)
      updateToolCall(data.id, {
        status: data.status === 'error' ? 'error' : 'done',
        output: data.output,
        result: data.output,
      })
    })

    es.addEventListener('usage', () => {})

    es.addEventListener('error', (e: MessageEvent) => {
      const data = JSON.parse(e.data)
      addMessage({
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `错误: ${data.message}`,
        timestamp: Date.now(),
      })
    })

    es.addEventListener('done', () => {
      setStreaming(false)
      disconnect()
    })

    es.onerror = () => {
      setStreaming(false)
      disconnect()
    }
  }, [addMessage, addToolCall, updateToolCall, updateLastMessage, setStreaming, setSessionId, disconnect, ensureAssistantMessage, updateLastAssistantContent])

  useEffect(() => {
    return () => disconnect()
  }, [disconnect])

  return { connect, disconnect }
}

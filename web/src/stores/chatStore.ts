import { create } from 'zustand'
import type { Message, ToolCall } from '@/types/chat'

interface ChatState {
  messages: Message[]
  isStreaming: boolean
  currentSessionId: string | null
  addMessage: (msg: Message) => void
  updateLastMessage: (updater: (msg: Message) => Message) => void
  updateLastAssistantContent: (delta: string) => void
  addToolCall: (tc: ToolCall) => void
  updateToolCall: (id: string, updater: Partial<ToolCall>) => void
  setStreaming: (v: boolean) => void
  setSessionId: (id: string) => void
  clearMessages: () => void
  setMessages: (msgs: Message[]) => void
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isStreaming: false,
  currentSessionId: null,
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  updateLastMessage: (updater) =>
    set((s) => {
      if (s.messages.length === 0) return s
      const msgs = [...s.messages]
      msgs[msgs.length - 1] = updater(msgs[msgs.length - 1])
      return { messages: msgs }
    }),
  updateLastAssistantContent: (delta: string) =>
    set((s) => {
      if (s.messages.length === 0) return s
      const msgs = [...s.messages]
      const last = msgs[msgs.length - 1]
      if (last.role !== 'assistant') return s
      msgs[msgs.length - 1] = { ...last, content: last.content + delta }
      return { messages: msgs }
    }),
  addToolCall: (tc) =>
    set((s) => {
      const msgs = [...s.messages]
      const last = msgs[msgs.length - 1]
      if (last && last.role === 'assistant') {
        msgs[msgs.length - 1] = {
          ...last,
          toolCalls: [...(last.toolCalls || []), tc],
        }
      }
      return { messages: msgs }
    }),
  updateToolCall: (id, updater) =>
    set((s) => ({
      messages: s.messages.map((m) => {
        if (m.role !== 'assistant' || !m.toolCalls) return m
        return {
          ...m,
          toolCalls: m.toolCalls.map((tc) =>
            tc.id === id ? { ...tc, ...updater } : tc
          ),
        }
      }),
    })),
  setStreaming: (v) => set({ isStreaming: v }),
  setSessionId: (id) => set({ currentSessionId: id }),
  clearMessages: () => set({ messages: [], currentSessionId: null }),
  setMessages: (msgs) => set({ messages: msgs }),
}))

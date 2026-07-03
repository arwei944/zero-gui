import { create } from 'zustand'
import type { SessionListItem } from '@/types/session'

interface SessionState {
  sessions: SessionListItem[]
  activeSessionId: string | null
  loading: boolean
  setSessions: (s: SessionListItem[]) => void
  setActiveSession: (id: string | null) => void
  setLoading: (v: boolean) => void
  removeSession: (id: string) => void
}

export const useSessionStore = create<SessionState>((set) => ({
  sessions: [],
  activeSessionId: null,
  loading: false,
  setSessions: (s) => set({ sessions: s }),
  setActiveSession: (id) => set({ activeSessionId: id }),
  setLoading: (v) => set({ loading: v }),
  removeSession: (id) =>
    set((s) => ({ sessions: s.sessions.filter((ss) => ss.id !== id) })),
}))

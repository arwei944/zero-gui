import { create } from 'zustand'

interface ConfigState {
  activeProvider: string | null
  activeModel: string | null
  providers: { name: string; type: string; active: boolean; models: string[] }[]
  models: { id: string; name: string; provider: string; capabilities: string[] }[]
  setActiveProvider: (p: string | null) => void
  setActiveModel: (m: string | null) => void
  setProviders: (p: ConfigState['providers']) => void
  setModels: (m: ConfigState['models']) => void
}

export const useConfigStore = create<ConfigState>((set) => ({
  activeProvider: null,
  activeModel: null,
  providers: [],
  models: [],
  setActiveProvider: (p) => set({ activeProvider: p }),
  setActiveModel: (m) => set({ activeModel: m }),
  setProviders: (p) => set({ providers: p }),
  setModels: (m) => set({ models: m }),
}))

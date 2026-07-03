import { create } from 'zustand'
import type { PermissionRequest } from '@/types/tool'

interface PermissionState {
  pendingRequest: PermissionRequest | null
  setPendingRequest: (req: PermissionRequest | null) => void
}

export const usePermissionStore = create<PermissionState>((set) => ({
  pendingRequest: null,
  setPendingRequest: (req) => set({ pendingRequest: req }),
}))

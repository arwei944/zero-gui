import { useCallback } from 'react'
import { api } from '@/lib/api'
import { usePermissionStore } from '@/stores/permissionStore'

export function usePermission() {
  const { pendingRequest, setPendingRequest } = usePermissionStore()

  const respond = useCallback(async (approved: boolean) => {
    if (!pendingRequest) return
    try {
      await api.permissions.respond({
        permission_id: pendingRequest.id,
        approved,
      })
    } finally {
      setPendingRequest(null)
    }
  }, [pendingRequest, setPendingRequest])

  return { pendingRequest, respond }
}

import { ShieldAlert } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { usePermission } from '@/hooks/usePermission'

export function PermissionDialog() {
  const { pendingRequest, respond } = usePermission()

  return (
    <Dialog open={!!pendingRequest} onOpenChange={() => {}}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
            权限请求
          </DialogTitle>
          <DialogDescription>
            {pendingRequest?.description || pendingRequest?.action}
          </DialogDescription>
        </DialogHeader>
        {pendingRequest?.path && (
          <div className="text-sm">
            <span className="text-muted-foreground">路径: </span>
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{pendingRequest.path}</code>
          </div>
        )}
        {pendingRequest?.command && (
          <div className="text-sm">
            <span className="text-muted-foreground">命令: </span>
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{pendingRequest.command}</code>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => respond(false)}>
            拒绝
          </Button>
          <Button onClick={() => respond(true)}>
            允许
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

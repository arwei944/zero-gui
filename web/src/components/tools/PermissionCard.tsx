import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePermission } from '@/hooks/usePermission'
import type { ToolCall } from '@/types/chat'

interface PermissionCardProps {
  toolCall: ToolCall
}

export function PermissionCard({ toolCall }: PermissionCardProps) {
  const { respond } = usePermission()
  const isDone = toolCall.status === 'done'

  return (
    <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3">
      <div className="flex items-start gap-2">
        <ShieldAlert className="h-4 w-4 text-amber-500 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
            请求权限
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
            {(toolCall.args?.description as string) || (toolCall.args?.action as string) || '执行操作'}
          </p>
          {!isDone && (
            <div className="flex gap-2 mt-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => respond(false)}
              >
                拒绝
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs"
                onClick={() => respond(true)}
              >
                允许
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

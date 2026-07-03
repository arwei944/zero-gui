import type { ToolCall } from '@/types/chat'
import { ReadFileCard } from './ReadFileCard'
import { EditFileCard } from './EditFileCard'
import { ExecCommandCard } from './ExecCommandCard'
import { WebFetchCard } from './WebFetchCard'
import { PermissionCard } from './PermissionCard'
import { Loader2 } from 'lucide-react'

interface ToolCallCardProps {
  toolCall: ToolCall
}

const toolComponents: Record<string, React.FC<{ toolCall: ToolCall }>> = {
  read_file: ReadFileCard,
  edit_file: EditFileCard,
  exec_command: ExecCommandCard,
  web_fetch: WebFetchCard,
  permission_request: PermissionCard,
}

export function ToolCallCard({ toolCall }: ToolCallCardProps) {
  const toolName = toolCall.name || toolCall.tool
  const SpecificCard = toolComponents[toolName]

  if (SpecificCard) {
    return <SpecificCard toolCall={toolCall} />
  }

  return (
    <div className="rounded-lg border border-border bg-card p-3 text-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        {toolCall.status === 'running' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        <span className="font-medium">{toolName}</span>
        {toolCall.status === 'done' && <span className="text-xs text-green-500">完成</span>}
        {toolCall.status === 'error' && <span className="text-xs text-red-500">失败</span>}
      </div>
      {toolCall.args && Object.keys(toolCall.args).length > 0 && (
        <pre className="mt-1 text-xs text-muted-foreground overflow-x-auto">
          {JSON.stringify(toolCall.args, null, 1)}
        </pre>
      )}
      {toolCall.output && (
        <pre className="mt-1 text-xs bg-muted p-2 rounded overflow-x-auto max-h-32 overflow-y-auto">
          {toolCall.output}
        </pre>
      )}
    </div>
  )
}

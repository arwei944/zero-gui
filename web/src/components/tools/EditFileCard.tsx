import { useState } from 'react'
import { FileEdit, ChevronDown, ChevronRight, CheckCircle, Loader2, XCircle } from 'lucide-react'
import type { ToolCall } from '@/types/chat'

interface EditFileCardProps {
  toolCall: ToolCall
}

export function EditFileCard({ toolCall }: EditFileCardProps) {
  const [expanded, setExpanded] = useState(false)
  const path = toolCall.args?.path as string || ''

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <button
        className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-muted/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
        <FileEdit className="h-3.5 w-3.5 text-amber-500" />
        <span className="text-xs font-mono flex-1 truncate">{path}</span>
        {toolCall.status === 'done' && <CheckCircle className="h-3.5 w-3.5 text-green-500" />}
        {toolCall.status === 'running' && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        {toolCall.status === 'error' && <XCircle className="h-3.5 w-3.5 text-destructive" />}
      </button>
      {expanded && toolCall.result && (
        <div className="px-3 pb-2">
          <pre className="text-xs text-muted-foreground overflow-x-auto max-h-60 bg-muted p-2 rounded">
            {toolCall.result}
          </pre>
        </div>
      )}
    </div>
  )
}

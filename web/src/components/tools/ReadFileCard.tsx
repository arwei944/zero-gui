import { useState } from 'react'
import { FileText, ChevronDown, ChevronRight, CheckCircle, Loader2, XCircle } from 'lucide-react'
import type { ToolCall } from '@/types/chat'
import { cn } from '@/lib/utils'

interface ReadFileCardProps {
  toolCall: ToolCall
}

export function ReadFileCard({ toolCall }: ReadFileCardProps) {
  const [expanded, setExpanded] = useState(false)
  const path = toolCall.args?.path as string || ''
  const content = toolCall.result || ''

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <button
        className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-muted/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
        <FileText className="h-3.5 w-3.5 text-blue-500" />
        <span className="text-xs font-mono flex-1 truncate">{path}</span>
        {toolCall.status === 'done' && <CheckCircle className="h-3.5 w-3.5 text-green-500" />}
        {toolCall.status === 'running' && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        {toolCall.status === 'error' && <XCircle className="h-3.5 w-3.5 text-destructive" />}
      </button>
      {expanded && content && (
        <pre className="px-3 pb-2 text-xs text-muted-foreground overflow-x-auto max-h-60">
          {content}
        </pre>
      )}
    </div>
  )
}

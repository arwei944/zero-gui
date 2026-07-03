import { useState } from 'react'
import { Terminal, ChevronDown, ChevronRight, CheckCircle, Loader2, XCircle } from 'lucide-react'
import type { ToolCall } from '@/types/chat'

interface ExecCommandCardProps {
  toolCall: ToolCall
}

export function ExecCommandCard({ toolCall }: ExecCommandCardProps) {
  const [expanded, setExpanded] = useState(false)
  const command = toolCall.args?.command as string || ''

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <button
        className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-muted/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
        <Terminal className="h-3.5 w-3.5 text-green-500" />
        <code className="text-xs font-mono flex-1 truncate">{command}</code>
        {toolCall.status === 'done' && <CheckCircle className="h-3.5 w-3.5 text-green-500" />}
        {toolCall.status === 'running' && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        {toolCall.status === 'error' && <XCircle className="h-3.5 w-3.5 text-destructive" />}
      </button>
      {expanded && toolCall.result && (
        <div className="px-3 pb-2">
          <pre className="text-xs text-muted-foreground overflow-x-auto max-h-60 bg-black/5 dark:bg-white/5 p-2 rounded font-mono">
            {toolCall.result}
          </pre>
        </div>
      )}
    </div>
  )
}

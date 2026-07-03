export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  toolCalls?: ToolCall[]
  timestamp: number
}

export interface ToolCall {
  id: string
  tool: string
  name: string
  args: Record<string, unknown>
  status: 'running' | 'done' | 'error'
  result?: string
  output?: string
}

export type ToolType = 'read_file' | 'edit_file' | 'exec_command' | 'web_fetch' | 'permission_request' | 'plan' | 'done'

export interface SSEEvent {
  event: string
  data: string
}

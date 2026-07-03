export interface ToolCardProps {
  toolCall: import('./chat').ToolCall
  onPermissionResponse?: (id: string, approved: boolean) => void
}

export interface PermissionRequest {
  id: string
  action: string
  path?: string
  command?: string
  description: string
}

export interface ToolCallCardConfig {
  icon: string
  color: string
  label: string
}

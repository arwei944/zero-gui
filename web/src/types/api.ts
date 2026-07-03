export interface ChatRequest {
  session_id?: string
  messages: { role: string; content: string }[]
  model?: string
  provider?: string
}

export interface ChatResponse {
  session_id: string
  stream_url: string
}

export interface PermissionResponse {
  permission_id: string
  approved: boolean
}

export interface Provider {
  name: string
  type: string
  active: boolean
  models: string[]
}

export interface Model {
  id: string
  name: string
  provider: string
  capabilities: string[]
}

export interface Config {
  active_model?: string
  active_provider?: string
  [key: string]: unknown
}

export interface FileEntry {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileEntry[]
}

export interface GitChange {
  path: string
  status: 'modified' | 'added' | 'deleted' | 'renamed'
  staged: boolean
}

export interface Worktree {
  path: string
  branch: string
  commit: string
  dirty: boolean
}

export interface MCPServer {
  id: string
  name: string
  command: string
  args: string[]
  enabled: boolean
  status: 'running' | 'stopped' | 'error'
}

export interface Skill {
  name: string
  description: string
  content: string
  updatedAt: string
}

export interface CronJob {
  id: string
  name: string
  schedule: string
  command: string
  enabled: boolean
  lastRun?: string
  nextRun?: string
}

export interface UsageStats {
  totalTokens: number
  totalCost: number
  byModel: { model: string; tokens: number; cost: number }[]
  byDay: { date: string; tokens: number }[]
}

export interface Plan {
  id: string
  title: string
  steps: PlanStep[]
  status: 'draft' | 'active' | 'completed' | 'failed'
}

export interface PlanStep {
  id: string
  description: string
  status: 'pending' | 'running' | 'done' | 'error'
  result?: string
}

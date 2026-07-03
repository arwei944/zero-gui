const API_BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`)
  return res.json()
}

export const api = {
  sessions: {
    list: () => request<import('@/types/session').SessionListItem[]>('/sessions'),
    get: (id: string) => request<import('@/types/session').Session>(`/sessions/${id}`),
    delete: (id: string) => request<void>(`/sessions/${id}`, { method: 'DELETE' }),
  },
  chat: {
    send: (data: import('@/types/api').ChatRequest) =>
      request<import('@/types/api').ChatResponse>('/chat', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    cancel: (sessionId: string) =>
      request<void>(`/chat/${sessionId}/cancel`, { method: 'POST' }),
    stream: (sessionId: string): EventSource =>
      new EventSource(`${API_BASE}/chat/${sessionId}/stream`),
  },
  permissions: {
    respond: (data: import('@/types/api').PermissionResponse) =>
      request<void>('/permissions/respond', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  providers: {
    list: () => request<import('@/types/api').Provider[]>('/providers'),
  },
  models: {
    list: () => request<import('@/types/api').Model[]>('/models'),
  },
  config: {
    get: () => request<import('@/types/api').Config>('/config'),
    update: (data: import('@/types/api').Config) =>
      request<void>('/config', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },
  system: {
    version: () => request<{ version: string }>('/version'),
    doctor: () => request<{ status: string }>('/doctor'),
  },
  files: {
    list: (path?: string) => request<import('@/types/api').FileEntry[]>('/files' + (path ? `?path=${encodeURIComponent(path)}` : '')),
    read: (path: string) => request<{ path: string; content: string; language: string }>(`/files/read?path=${encodeURIComponent(path)}`),
    write: (path: string, content: string) => request<{ status: string }>('/files/write', { method: 'POST', body: JSON.stringify({ path, content }) }),
    diff: (path: string) => request<{ path: string; original: string; modified: string }>(`/files/diff?path=${encodeURIComponent(path)}`),
    info: () => request<{ workspace: string }>('/files/info'),
  },
  changes: {
    list: () => request<import('@/types/api').GitChange[]>('/changes'),
    commit: (message: string) => request<void>('/changes/commit', { method: 'POST', body: JSON.stringify({ message }) }),
  },
  worktrees: {
    list: () => request<import('@/types/api').Worktree[]>('/worktrees'),
    create: (path: string, branch: string) => request<void>('/worktrees', { method: 'POST', body: JSON.stringify({ path, branch }) }),
  },
  mcp: {
    list: () => request<import('@/types/api').MCPServer[]>('/mcp/servers'),
    create: (data: Partial<import('@/types/api').MCPServer>) => request<void>('/mcp/servers', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) => request<void>(`/mcp/servers/${id}`, { method: 'DELETE' }),
  },
  skills: {
    list: () => request<import('@/types/api').Skill[]>('/skills'),
    update: (name: string, content: string) => request<void>(`/skills/${encodeURIComponent(name)}`, { method: 'PUT', body: JSON.stringify({ content }) }),
  },
  cron: {
    list: () => request<import('@/types/api').CronJob[]>('/cron/jobs'),
    create: (data: Partial<import('@/types/api').CronJob>) => request<void>('/cron/jobs', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) => request<void>(`/cron/jobs/${id}`, { method: 'DELETE' }),
  },
  usage: {
    stats: () => request<import('@/types/api').UsageStats>('/usage'),
  },
  plans: {
    list: () => request<import('@/types/api').Plan[]>('/plans'),
    get: (id: string) => request<import('@/types/api').Plan>(`/plans/${id}`),
  },
}

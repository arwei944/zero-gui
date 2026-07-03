import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { MCPServer } from '@/types/api'

export function MCPServersTab() {
  const [servers, setServers] = useState<MCPServer[]>([])
  const [name, setName] = useState('')
  const [command, setCommand] = useState('')

  const fetchServers = () => {
    api.mcp.list().then(setServers).catch(() => {})
  }

  useEffect(() => { fetchServers() }, [])

  const addServer = async () => {
    if (!name || !command) return
    await api.mcp.create({ name, command, args: [], enabled: true })
    setName('')
    setCommand('')
    fetchServers()
  }

  const deleteServer = async (id: string) => {
    await api.mcp.delete(id)
    fetchServers()
  }

  return (
    <div className="space-y-4">
      {servers.length === 0 && (
        <p className="text-sm text-muted-foreground">未配置任何 MCP 服务</p>
      )}
      {servers.map((s) => (
        <div key={s.id} className="rounded-lg border border-border p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{s.name}</p>
              <p className="text-xs text-muted-foreground font-mono">{s.command} {s.args?.join(' ')}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded ${
                s.status === 'running' ? 'bg-green-500/10 text-green-600' :
                s.status === 'error' ? 'bg-red-500/10 text-red-600' :
                'bg-muted text-muted-foreground'
              }`}>
                {s.status === 'running' ? '运行中' : s.status === 'error' ? '错误' : '已停止'}
              </span>
              <Button variant="destructive" size="sm" onClick={() => deleteServer(s.id)}>删除</Button>
            </div>
          </div>
        </div>
      ))}
      <div className="border-t border-border pt-4 space-y-2">
        <p className="text-sm font-medium">添加 MCP 服务</p>
        <Input placeholder="服务名称" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="命令 (例如 npx, python)" value={command} onChange={(e) => setCommand(e.target.value)} />
        <Button size="sm" onClick={addServer} disabled={!name || !command}>添加</Button>
      </div>
    </div>
  )
}

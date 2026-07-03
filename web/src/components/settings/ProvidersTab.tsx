import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Provider } from '@/types/api'

export function ProvidersTab() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [name, setName] = useState('')
  const [type, setType] = useState('openai')
  const [apiKey, setApiKey] = useState('')

  const fetchProviders = () => {
    api.providers.list().then(setProviders).catch(() => {})
  }

  useEffect(() => { fetchProviders() }, [])

  const addProvider = async () => {
    if (!name) return
    await api.config.update({ ...await api.config.get(), providers: [...providers, { name, type, active: false, models: [] }] })
    setName('')
    setApiKey('')
    fetchProviders()
  }

  return (
    <div className="space-y-4">
      {providers.length === 0 && (
        <p className="text-sm text-muted-foreground">未配置任何提供商</p>
      )}
      {providers.map((p) => (
        <div key={p.name} className="rounded-lg border border-border p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{p.name}</p>
              <p className="text-xs text-muted-foreground">类型: {p.type}</p>
            </div>
            <div className="flex items-center gap-2">
              {p.active && <span className="text-xs bg-green-500/10 text-green-600 px-2 py-0.5 rounded">活跃</span>}
              <div className={`h-2 w-2 rounded-full ${p.active ? 'bg-green-500' : 'bg-muted-foreground'}`} />
            </div>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            模型数量: {p.models.length}
          </div>
        </div>
      ))}
      <div className="border-t border-border pt-4 space-y-2">
        <p className="text-sm font-medium">添加提供商</p>
        <Input placeholder="名称" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="类型 (openai, anthropic 等)" value={type} onChange={(e) => setType(e.target.value)} />
        <Input type="password" placeholder="API 密钥" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
        <Button size="sm" onClick={addProvider} disabled={!name}>添加</Button>
      </div>
    </div>
  )
}

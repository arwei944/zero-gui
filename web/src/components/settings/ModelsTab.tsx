import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { useConfigStore } from '@/stores/configStore'
import { Button } from '@/components/ui/button'
import type { Model } from '@/types/api'

export function ModelsTab() {
  const { models, activeModel, setActiveModel } = useConfigStore()
  const [localModels, setLocalModels] = useState<Model[]>([])

  useEffect(() => {
    api.models.list().then((list) => {
      setLocalModels(list)
      useConfigStore.getState().setModels(list)
    }).catch(() => {})
  }, [])

  const displayModels = localModels.length > 0 ? localModels : models

  const handleSelect = async (modelId: string) => {
    setActiveModel(modelId)
    await api.config.update({ active_model: modelId })
  }

  return (
    <div className="space-y-3">
      {displayModels.length === 0 && (
        <p className="text-sm text-muted-foreground">未配置任何模型</p>
      )}
      {displayModels.map((m) => (
        <div
          key={m.id}
          className={`rounded-lg border p-3 cursor-pointer transition-colors ${
            activeModel === m.id ? 'border-primary bg-primary/5' : 'border-border'
          }`}
          onClick={() => handleSelect(m.id)}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{m.name}</p>
              <p className="text-xs text-muted-foreground">{m.provider}</p>
            </div>
            {activeModel === m.id && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">当前使用</span>
            )}
          </div>
          {m.capabilities && m.capabilities.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {m.capabilities.map((c) => (
                <span key={c} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{c}</span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

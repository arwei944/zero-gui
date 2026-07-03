import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import type { UsageStats } from '@/types/api'

export function TokenUsage() {
  const [stats, setStats] = useState<UsageStats | null>(null)

  useEffect(() => {
    api.usage.stats().then(setStats).catch(() => {})
  }, [])

  if (!stats) {
    return (
      <div className="rounded-lg border border-border p-4">
        <p className="text-sm text-muted-foreground">Loading usage stats...</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex gap-6">
        <div>
          <p className="text-xs text-muted-foreground">Total Tokens</p>
          <p className="text-2xl font-semibold">{stats.totalTokens.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Total Cost</p>
          <p className="text-2xl font-semibold">${stats.totalCost.toFixed(4)}</p>
        </div>
      </div>
      {stats.byModel.length > 0 && (
        <div className="mt-4 space-y-1">
          <p className="text-xs text-muted-foreground mb-1">By Model</p>
          {stats.byModel.map((m) => (
            <div key={m.model} className="flex items-center justify-between text-xs">
              <span>{m.model}</span>
              <span className="text-muted-foreground">{m.tokens.toLocaleString()} tokens / ${m.cost.toFixed(4)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

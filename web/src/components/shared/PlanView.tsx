import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { Plan } from '@/types/api'

const statusColors: Record<string, string> = {
  pending: 'bg-muted text-muted-foreground',
  running: 'bg-blue-500/10 text-blue-600',
  done: 'bg-green-500/10 text-green-600',
  error: 'bg-red-500/10 text-red-600',
}

const planStatusColors: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  active: 'bg-blue-500/10 text-blue-600',
  completed: 'bg-green-500/10 text-green-600',
  failed: 'bg-red-500/10 text-red-600',
}

export function PlanView() {
  const [plans, setPlans] = useState<Plan[]>([])

  useEffect(() => {
    api.plans.list().then(setPlans).catch(() => {})
  }, [])

  if (plans.length === 0) {
    return (
      <div className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">
        No plans yet
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {plans.map((plan) => (
        <div key={plan.id} className="rounded-lg border border-border">
          <div className="flex items-center justify-between p-3 border-b border-border">
            <h3 className="text-sm font-medium">{plan.title}</h3>
            <span className={cn('text-xs px-2 py-0.5 rounded', planStatusColors[plan.status])}>
              {plan.status}
            </span>
          </div>
          <div className="divide-y divide-border">
            {plan.steps.map((step) => (
              <div key={step.id} className="p-3">
                <div className="flex items-start justify-between">
                  <p className="text-sm">{step.description}</p>
                  <span className={cn('text-xs px-2 py-0.5 rounded shrink-0 ml-2', statusColors[step.status])}>
                    {step.status}
                  </span>
                </div>
                {step.result && (
                  <p className="mt-1 text-xs text-muted-foreground font-mono whitespace-pre-wrap">
                    {step.result}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

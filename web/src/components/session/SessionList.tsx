import { useSession } from '@/hooks/useSession'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SessionGroup } from './SessionGroup'
import { SessionItem } from './SessionItem'

export function SessionList() {
  const { sessions, activeSessionId, selectSession, loading } = useSession()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-foreground" />
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <div className="px-3 py-8 text-center text-xs text-muted-foreground">
        暂无会话
      </div>
    )
  }

  const groups: Record<string, typeof sessions> = {}
  const now = new Date()
  const todayStr = now.toDateString()
  const yesterdayStr = new Date(now.getTime() - 86400000).toDateString()

  for (const s of sessions) {
    const d = new Date(s.createdAt).toDateString()
    let groupKey = '更早'
    if (d === todayStr) groupKey = '今天'
    else if (d === yesterdayStr) groupKey = '昨天'
    if (!groups[groupKey]) groups[groupKey] = []
    groups[groupKey].push(s)
  }

  return (
    <ScrollArea className="h-full">
      <div className="py-2 px-2 space-y-1">
        {Object.entries(groups).map(([label, items]) => (
          <div key={label}>
            <SessionGroup label={label} />
            {items.map((s) => (
              <SessionItem
                key={s.id}
                session={s}
                active={s.id === activeSessionId}
                onSelect={() => selectSession(s.id)}
              />
            ))}
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}

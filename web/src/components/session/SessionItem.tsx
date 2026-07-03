import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useSession } from '@/hooks/useSession'
import { truncate } from '@/lib/utils'
import type { SessionListItem } from '@/types/session'

interface SessionItemProps {
  session: SessionListItem
  active: boolean
  onSelect: () => void
}

export function SessionItem({ session, active, onSelect }: SessionItemProps) {
  const [hover, setHover] = useState(false)
  const { deleteSession } = useSession()

  return (
    <div
      className={cn(
        'group relative flex items-start gap-2 rounded-md px-3 py-2 cursor-pointer text-sm transition-colors',
        active
          ? 'bg-accent text-accent-foreground'
          : 'hover:bg-muted text-muted-foreground hover:text-foreground'
      )}
      onClick={onSelect}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="flex-1 min-w-0">
        <div className="font-medium text-xs truncate">
          {session.title || '新会话'}
        </div>
        <div className="text-[11px] truncate mt-0.5 opacity-70">
          {truncate(session.preview, 40)}
        </div>
      </div>
      {hover && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0 opacity-60 hover:opacity-100"
          onClick={(e) => {
            e.stopPropagation()
            deleteSession(session.id)
          }}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      )}
    </div>
  )
}

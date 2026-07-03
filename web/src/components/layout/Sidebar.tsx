import { Plus, PanelLeftClose, PanelLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SessionList } from '@/components/session/SessionList'
import { useSession } from '@/hooks/useSession'
import { cn } from '@/lib/utils'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { newSession } = useSession()

  return (
    <aside className={cn(
      'flex flex-col border-r border-border bg-background transition-all duration-200',
      collapsed ? 'w-0 overflow-hidden' : 'w-60'
    )}>
      <div className="flex items-center justify-between p-3 border-b border-border">
        <Button variant="ghost" size="sm" className="h-8 text-xs gap-1" onClick={newSession}>
          <Plus className="h-3.5 w-3.5" />
          新建会话
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onToggle}>
          <PanelLeftClose className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex-1 overflow-hidden">
        <SessionList />
      </div>
    </aside>
  )
}

export function SidebarToggle({ collapsed, onToggle }: SidebarProps) {
  if (!collapsed) return null
  return (
    <Button
      variant="ghost"
      size="icon"
      className="fixed left-2 top-14 z-40 h-7 w-7 bg-background border border-border shadow-sm"
      onClick={onToggle}
    >
      <PanelLeft className="h-3.5 w-3.5" />
    </Button>
  )
}

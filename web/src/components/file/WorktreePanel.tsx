import { useState, useEffect, useCallback } from 'react'
import { Worktree } from '@/types/api'
import { api } from '@/lib/api'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RefreshCw, GitBranch, Plus, FolderGit2, Circle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function WorktreePanel() {
  const [worktrees, setWorktrees] = useState<Worktree[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newPath, setNewPath] = useState('')
  const [newBranch, setNewBranch] = useState('')
  const [creating, setCreating] = useState(false)

  const fetchWorktrees = useCallback(() => {
    setLoading(true)
    api.worktrees.list().then(setWorktrees).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchWorktrees()
  }, [fetchWorktrees])

  const handleCreate = async () => {
    if (!newPath.trim() || !newBranch.trim()) return
    setCreating(true)
    try {
      await api.worktrees.create(newPath, newBranch)
      setNewPath('')
      setNewBranch('')
      setShowForm(false)
      await fetchWorktrees()
    } catch {}
    setCreating(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-border">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Worktrees</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={fetchWorktrees} disabled={loading}>
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="border-b border-border p-3 space-y-2 bg-muted/30">
          <Input
            placeholder="Path (e.g., ../worktree-feature)"
            value={newPath}
            onChange={(e) => setNewPath(e.target.value)}
            className="h-8 text-xs"
          />
          <Input
            placeholder="Branch name"
            value={newBranch}
            onChange={(e) => setNewBranch(e.target.value)}
            className="h-8 text-xs"
          />
          <div className="flex gap-1">
            <Button size="sm" className="h-7 flex-1 text-xs" onClick={handleCreate} disabled={creating || !newPath.trim() || !newBranch.trim()}>
              {creating ? 'Creating...' : 'Create'}
            </Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <ScrollArea className="flex-1">
        {worktrees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
            <FolderGit2 className="h-8 w-8" />
            <span className="text-sm">No worktrees</span>
          </div>
        ) : (
          <div className="p-3 space-y-2">
            {worktrees.map((wt) => (
              <div key={wt.path} className="border border-border rounded-lg p-3 space-y-1.5 hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="h-4 w-4 text-foreground shrink-0" />
                  <span className="text-xs font-medium truncate">{wt.path}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <GitBranch className="h-3 w-3" />
                  <span className="font-mono">{wt.branch}</span>
                  <span className="font-mono text-[10px]">{wt.commit.slice(0, 7)}</span>
                  {wt.dirty && (
                    <span className="flex items-center gap-1 text-yellow-500">
                      <Circle className="h-2 w-2 fill-yellow-500" />
                      dirty
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}

import { useState, useEffect, useCallback } from 'react'
import { GitChange } from '@/types/api'
import { api } from '@/lib/api'
import { DiffView } from './DiffView'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RefreshCw, GitCommit, GitBranch, Plus, FileEdit, Trash2, ArrowRight, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const statusIcons: Record<string, typeof FileEdit> = {
  modified: FileEdit,
  added: Plus,
  deleted: Trash2,
  renamed: ArrowRight,
}

const statusColors: Record<string, string> = {
  modified: 'text-yellow-500',
  added: 'text-green-500',
  deleted: 'text-red-500',
  renamed: 'text-blue-500',
}

export function GitPanel() {
  const [changes, setChanges] = useState<GitChange[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedChange, setSelectedChange] = useState<GitChange | null>(null)
  const [diffOriginal, setDiffOriginal] = useState('')
  const [diffModified, setDiffModified] = useState('')
  const [diffLoading, setDiffLoading] = useState(false)
  const [commitMessage, setCommitMessage] = useState('')
  const [showCommitForm, setShowCommitForm] = useState(false)
  const [committing, setCommitting] = useState(false)

  const fetchChanges = useCallback(() => {
    setLoading(true)
    api.changes.list().then(setChanges).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchChanges()
  }, [fetchChanges])

  const handleSelectChange = async (change: GitChange) => {
    setSelectedChange(change)
    setDiffLoading(true)
    try {
      const res = await api.files.diff(change.path)
      setDiffOriginal(res.original)
      setDiffModified(res.modified)
    } catch {
      setDiffOriginal('')
      setDiffModified('')
    }
    setDiffLoading(false)
  }

  const handleCommit = async () => {
    if (!commitMessage.trim()) return
    setCommitting(true)
    try {
      await api.changes.commit(commitMessage)
      setCommitMessage('')
      setShowCommitForm(false)
      setSelectedChange(null)
      await fetchChanges()
    } catch {}
    setCommitting(false)
  }

  return (
    <div className="flex h-full">
      <div className="w-60 border-r border-border flex flex-col">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-border">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Changes</span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={fetchChanges} disabled={loading}>
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <ScrollArea className="flex-1">
          {changes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground gap-1">
              <GitBranch className="h-6 w-6" />
              <span className="text-xs">No changes</span>
            </div>
          ) : (
            <div className="py-1">
              {changes.map((change) => {
                const Icon = statusIcons[change.status] || FileEdit
                return (
                  <button
                    key={change.path}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-1.5 text-xs hover:bg-accent text-left transition-colors',
                      selectedChange?.path === change.path && 'bg-accent'
                    )}
                    onClick={() => handleSelectChange(change)}
                  >
                    <Icon className={cn('h-3.5 w-3.5 shrink-0', statusColors[change.status])} />
                    <span className="flex-1 truncate">{change.path}</span>
                    {change.staged && <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />}
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>
        <div className="border-t border-border p-2">
          {showCommitForm ? (
            <div className="flex flex-col gap-2">
              <Input
                placeholder="Commit message"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                className="h-8 text-xs"
                onKeyDown={(e) => e.key === 'Enter' && handleCommit()}
              />
              <div className="flex gap-1">
                <Button size="sm" className="h-7 flex-1 text-xs" onClick={handleCommit} disabled={committing || !commitMessage.trim()}>
                  {committing ? 'Committing...' : 'Commit'}
                </Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowCommitForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button size="sm" className="w-full h-7 text-xs" onClick={() => setShowCommitForm(true)} disabled={changes.length === 0}>
              <GitCommit className="h-3.5 w-3.5" />
              Commit
            </Button>
          )}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        {selectedChange ? (
          diffLoading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Loading diff...</div>
          ) : (
            <DiffView original={diffOriginal} modified={diffModified} filePath={selectedChange.path} />
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
            <GitCommit className="h-10 w-10" />
            <span className="text-sm">Select a change to view diff</span>
          </div>
        )}
      </div>
    </div>
  )
}

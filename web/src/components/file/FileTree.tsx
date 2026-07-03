import { useState } from 'react'
import { File, Folder, FolderOpen, ChevronRight, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FileEntry } from '@/types/api'

interface FileTreeProps {
  files: FileEntry[]
  onSelect: (path: string) => void
  selectedPath?: string
}

function TreeNode({ entry, onSelect, selectedPath, depth = 0 }: { entry: FileEntry; onSelect: (path: string) => void; selectedPath?: string; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 1)
  const isDir = entry.type === 'directory'

  return (
    <div>
      <button
        className={cn(
          'flex w-full items-center gap-1 px-2 py-1 text-left text-xs hover:bg-accent rounded-sm transition-colors',
          selectedPath === entry.path && 'bg-accent text-accent-foreground'
        )}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={() => {
          if (isDir) setExpanded(!expanded)
          else onSelect(entry.path)
        }}
      >
        {isDir ? (
          expanded ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />
        ) : (
          <span className="w-3" />
        )}
        {isDir ? (
          expanded ? <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-500" /> : <Folder className="h-3.5 w-3.5 shrink-0 text-amber-500" />
        ) : (
          <File className="h-3.5 w-3.5 shrink-0 text-blue-400" />
        )}
        <span className="truncate">{entry.name}</span>
      </button>
      {isDir && expanded && entry.children?.map((child) => (
        <TreeNode key={child.path} entry={child} onSelect={onSelect} selectedPath={selectedPath} depth={depth + 1} />
      ))}
    </div>
  )
}

export function FileTree({ files, onSelect, selectedPath }: FileTreeProps) {
  return (
    <div className="py-1">
      <div className="px-3 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border mb-1">
        Workspace
      </div>
      {files.map((entry) => (
        <TreeNode key={entry.path} entry={entry} onSelect={onSelect} selectedPath={selectedPath} />
      ))}
    </div>
  )
}

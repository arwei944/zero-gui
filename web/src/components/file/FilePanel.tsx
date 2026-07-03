import { useState, useEffect, useCallback } from 'react'
import { FileTree } from './FileTree'
import { FileViewer } from './FileViewer'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { FileEntry } from '@/types/api'
import { RefreshCw, PanelLeftClose, PanelRightClose, FileCode2 } from 'lucide-react'

export function FilePanel() {
  const [files, setFiles] = useState<FileEntry[]>([])
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchFiles = useCallback(() => {
    setLoading(true)
    api.files.list().then(setFiles).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchFiles()
  }, [fetchFiles])

  return (
    <div className="flex h-full">
      <div className="w-60 border-r border-border flex flex-col">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-border">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Files</span>
          <div className="flex gap-0.5">
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={fetchFiles} disabled={loading}>
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <FileTree
            files={files}
            onSelect={setSelectedPath}
            selectedPath={selectedPath || undefined}
          />
        </ScrollArea>
      </div>
      <div className="flex-1 min-w-0">
        {selectedPath ? (
          <FileViewer filePath={selectedPath} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
            <FileCode2 className="h-10 w-10" />
            <span className="text-sm">Select a file to view</span>
          </div>
        )}
      </div>
    </div>
  )
}

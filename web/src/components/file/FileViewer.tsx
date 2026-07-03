import { useState, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { api } from '@/lib/api'
import { Loader2, AlertCircle } from 'lucide-react'

interface FileViewerProps {
  filePath: string
}

const languageMap: Record<string, string> = {
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.go': 'go',
  '.json': 'json',
  '.md': 'markdown',
  '.css': 'css',
  '.html': 'html',
  '.py': 'python',
  '.rs': 'rust',
  '.yaml': 'yaml',
  '.yml': 'yaml',
}

function detectLanguage(filePath: string): string {
  const ext = '.' + filePath.split('.').pop()?.toLowerCase()
  return languageMap[ext] || 'plaintext'
}

export function FileViewer({ filePath }: FileViewerProps) {
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setContent(null)
    api.files.read(filePath).then((res) => {
      setContent(res.content)
    }).catch((e) => {
      setError(e.message || 'Failed to load file')
    }).finally(() => {
      setLoading(false)
    })
  }, [filePath])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
        <AlertCircle className="h-6 w-6 text-destructive" />
        <span className="text-sm">{error}</span>
      </div>
    )
  }

  return (
    <Editor
      height="100%"
      language={detectLanguage(filePath)}
      value={content || ''}
      theme="vs-dark"
      options={{
        readOnly: true,
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        wordWrap: 'on',
      }}
    />
  )
}

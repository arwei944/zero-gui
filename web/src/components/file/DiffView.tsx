import { useState } from 'react'
import { DiffEditor } from '@monaco-editor/react'
import { Button } from '@/components/ui/button'
import { Columns2, AlignJustify } from 'lucide-react'

interface DiffViewProps {
  original: string
  modified: string
  language?: string
  filePath?: string
}

function detectLanguage(filePath?: string): string {
  if (!filePath) return 'plaintext'
  const ext = '.' + filePath.split('.').pop()?.toLowerCase()
  const map: Record<string, string> = {
    '.ts': 'typescript', '.tsx': 'typescript', '.js': 'javascript',
    '.go': 'go', '.json': 'json', '.md': 'markdown', '.css': 'css',
    '.html': 'html', '.py': 'python', '.rs': 'rust', '.yaml': 'yaml', '.yml': 'yaml',
  }
  return map[ext] || 'plaintext'
}

export function DiffView({ original, modified, language, filePath }: DiffViewProps) {
  const [sideBySide, setSideBySide] = useState(true)
  const lang = language || detectLanguage(filePath)

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-end gap-1 px-2 py-1 border-b border-border">
        <Button
          variant={sideBySide ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 px-2"
          onClick={() => setSideBySide(true)}
        >
          <Columns2 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant={!sideBySide ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 px-2"
          onClick={() => setSideBySide(false)}
        >
          <AlignJustify className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex-1 min-h-0">
        <DiffEditor
          height="100%"
          language={lang}
          original={original}
          modified={modified}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 13,
            renderSideBySide: sideBySide,
            scrollBeyondLastLine: false,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  )
}

import { Circle } from 'lucide-react'

export function StatusBar() {
  return (
    <footer className="flex h-6 items-center justify-between border-t border-border px-4 bg-background">
      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Circle className="h-2 w-2 fill-green-500 text-green-500" />
          MCP
        </span>
        <span>Tokens: 0</span>
        <span>Sandbox: idle</span>
      </div>
      <div className="text-[11px] text-muted-foreground">
        v0.1.0
      </div>
    </footer>
  )
}

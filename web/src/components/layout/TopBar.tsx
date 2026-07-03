import { useState } from 'react'
import { Settings, Moon, Sun, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useConfigStore } from '@/stores/configStore'
import { SettingsPanel } from '@/components/settings/SettingsPanel'

export function TopBar() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const { activeProvider, activeModel, providers, models, setActiveProvider, setActiveModel } = useConfigStore()

  const toggleTheme = () => {
    setDark(!dark)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <>
      <header className="flex h-12 items-center justify-between border-b border-border px-4 bg-background">
        <div className="flex items-center gap-3">
          <span className="font-bold text-sm">Zero GUI</span>
        </div>

        <div className="flex items-center gap-2">
          <Select value={activeProvider || undefined} onValueChange={setActiveProvider}>
            <SelectTrigger className="h-7 w-[120px] text-xs">
              <SelectValue placeholder="选择提供商" />
            </SelectTrigger>
            <SelectContent>
              {providers.map((p) => (
                <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={activeModel || undefined} onValueChange={setActiveModel}>
            <SelectTrigger className="h-7 w-[140px] text-xs">
              <SelectValue placeholder="选择模型" />
            </SelectTrigger>
            <SelectContent>
              {models.map((m) => (
                <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={toggleTheme}>
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </Button>

          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSettingsOpen(true)}>
            <Settings className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      <SettingsPanel open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  )
}

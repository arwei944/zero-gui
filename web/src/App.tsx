import { useState, useEffect } from 'react'
import { TopBar } from '@/components/layout/TopBar'
import { Sidebar, SidebarToggle } from '@/components/layout/Sidebar'
import { StatusBar } from '@/components/layout/StatusBar'
import { ChatView } from '@/components/chat/ChatView'
import { FilePanel } from '@/components/file/FilePanel'
import { GitPanel } from '@/components/file/GitPanel'
import { WorktreePanel } from '@/components/file/WorktreePanel'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useConfigStore } from '@/stores/configStore'
import { api } from '@/lib/api'
import { MessageSquare, Files, GitBranch, FolderGit2 } from 'lucide-react'

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const { setProviders, setModels, setActiveProvider, setActiveModel } = useConfigStore()

  useEffect(() => {
    Promise.all([
      api.providers.list().catch(() => []),
      api.models.list().catch(() => []),
      api.config.get().catch(() => ({} as import('@/types/api').Config)),
    ]).then(([providers, models, config]) => {
      setProviders(providers as any)
      setModels(models as any)
      if (config.active_provider) setActiveProvider(config.active_provider)
      if (config.active_model) setActiveModel(config.active_model)
    })
  }, [])

  return (
    <div className="flex h-screen flex-col bg-background">
      <TopBar />
      <div className="flex items-center gap-0.5 px-3 py-1 border-b border-border bg-background">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex">
          <TabsList className="h-8">
            <TabsTrigger value="chat" className="h-7 text-xs gap-1 px-3">
              <MessageSquare className="h-3.5 w-3.5" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="files" className="h-7 text-xs gap-1 px-3">
              <Files className="h-3.5 w-3.5" />
              Files
            </TabsTrigger>
            <TabsTrigger value="git" className="h-7 text-xs gap-1 px-3">
              <GitBranch className="h-3.5 w-3.5" />
              Git
            </TabsTrigger>
            <TabsTrigger value="worktrees" className="h-7 text-xs gap-1 px-3">
              <FolderGit2 className="h-3.5 w-3.5" />
              Worktrees
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex flex-1 min-h-0">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <SidebarToggle collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <main className="flex-1 flex flex-col min-w-0">
          {activeTab === 'chat' && <ChatView />}
          {activeTab === 'files' && <FilePanel />}
          {activeTab === 'git' && <GitPanel />}
          {activeTab === 'worktrees' && <WorktreePanel />}
        </main>
      </div>
      <StatusBar />
    </div>
  )
}

export default App

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ProvidersTab } from './ProvidersTab'
import { ModelsTab } from './ModelsTab'
import { MCPServersTab } from './MCPServersTab'
import { SkillsTab } from './SkillsTab'
import { CronTab } from './CronTab'

interface SettingsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsPanel({ open, onOpenChange }: SettingsPanelProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>设置</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="providers">
          <TabsList className="grid grid-cols-5">
            <TabsTrigger value="providers">提供商</TabsTrigger>
            <TabsTrigger value="models">模型</TabsTrigger>
            <TabsTrigger value="mcp">MCP 服务</TabsTrigger>
            <TabsTrigger value="skills">技能</TabsTrigger>
            <TabsTrigger value="cron">定时任务</TabsTrigger>
          </TabsList>
          <TabsContent value="providers"><ProvidersTab /></TabsContent>
          <TabsContent value="models"><ModelsTab /></TabsContent>
          <TabsContent value="mcp"><MCPServersTab /></TabsContent>
          <TabsContent value="skills"><SkillsTab /></TabsContent>
          <TabsContent value="cron"><CronTab /></TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { CronJob } from '@/types/api'

export function CronTab() {
  const [jobs, setJobs] = useState<CronJob[]>([])
  const [name, setName] = useState('')
  const [schedule, setSchedule] = useState('')
  const [command, setCommand] = useState('')

  const fetchJobs = () => {
    api.cron.list().then(setJobs).catch(() => {})
  }

  useEffect(() => { fetchJobs() }, [])

  const addJob = async () => {
    if (!name || !schedule || !command) return
    await api.cron.create({ name, schedule, command })
    setName('')
    setSchedule('')
    setCommand('')
    fetchJobs()
  }

  const deleteJob = async (id: string) => {
    await api.cron.delete(id)
    fetchJobs()
  }

  return (
    <div className="space-y-4">
      {jobs.length === 0 && (
        <p className="text-sm text-muted-foreground">未设置任何定时任务</p>
      )}
      {jobs.map((j) => (
        <div key={j.id} className="rounded-lg border border-border p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{j.name}</p>
              <p className="text-xs text-muted-foreground font-mono">{j.schedule}</p>
              <p className="text-xs text-muted-foreground">{j.command}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded ${
                j.enabled ? 'bg-green-500/10 text-green-600' : 'bg-muted text-muted-foreground'
              }`}>
                {j.enabled ? '已启用' : '已禁用'}
              </span>
              <Button variant="destructive" size="sm" onClick={() => deleteJob(j.id)}>删除</Button>
            </div>
          </div>
          {(j.lastRun || j.nextRun) && (
            <div className="mt-1 text-[10px] text-muted-foreground space-x-4">
              {j.lastRun && <span>上次: {j.lastRun}</span>}
              {j.nextRun && <span>下次: {j.nextRun}</span>}
            </div>
          )}
        </div>
      ))}
      <div className="border-t border-border pt-4 space-y-2">
        <p className="text-sm font-medium">添加定时任务</p>
        <Input placeholder="任务名称" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="调度表达式 (例如 0 * * * *)" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
        <Input placeholder="要运行的命令" value={command} onChange={(e) => setCommand(e.target.value)} />
        <Button size="sm" onClick={addJob} disabled={!name || !schedule || !command}>添加</Button>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import type { Skill } from '@/types/api'

export function SkillsTab() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')

  const fetchSkills = () => {
    api.skills.list().then(setSkills).catch(() => {})
  }

  useEffect(() => { fetchSkills() }, [])

  const toggleExpand = (name: string, content: string) => {
    if (expanded === name) {
      setExpanded(null)
    } else {
      setExpanded(name)
      setEditContent(content)
    }
  }

  const saveSkill = async (name: string) => {
    await api.skills.update(name, editContent)
    setExpanded(null)
    fetchSkills()
  }

  return (
    <div className="space-y-3">
      {skills.length === 0 && (
        <p className="text-sm text-muted-foreground">未安装任何技能</p>
      )}
      {skills.map((s) => (
        <div key={s.name} className="rounded-lg border border-border">
          <div
            className="p-3 cursor-pointer hover:bg-muted/50"
            onClick={() => toggleExpand(s.name, s.content)}
          >
            <p className="text-sm font-medium">{s.name}</p>
            {s.description && (
              <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>
            )}
          </div>
          {expanded === s.name && (
            <div className="border-t border-border p-3 space-y-2">
              <textarea
                className="w-full h-40 rounded border border-border bg-background p-2 text-xs font-mono resize-y"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={() => saveSkill(s.name)}>保存</Button>
                <Button size="sm" variant="outline" onClick={() => setExpanded(null)}>取消</Button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

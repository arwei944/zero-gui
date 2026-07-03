interface SessionGroupProps {
  label: string
}

export function SessionGroup({ label }: SessionGroupProps) {
  return (
    <div className="px-3 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
      {label}
    </div>
  )
}

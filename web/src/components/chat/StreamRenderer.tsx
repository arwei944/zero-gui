interface StreamRendererProps {
  content: string
}

export function StreamRenderer({ content }: StreamRendererProps) {
  if (!content) return null

  return (
    <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
      {content}
    </div>
  )
}

import type { Message } from '@/types/chat'
import { ToolCallCard } from '@/components/tools/ToolCallCard'
import { StreamRenderer } from './StreamRenderer'

interface AssistantMessageProps {
  message: Message
}

export function AssistantMessage({ message }: AssistantMessageProps) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] space-y-2">
        <StreamRenderer content={message.content} />
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="space-y-2 mt-2">
            {message.toolCalls.map((tc) => (
              <ToolCallCard key={tc.id} toolCall={tc} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

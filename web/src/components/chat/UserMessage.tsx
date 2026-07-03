import type { Message } from '@/types/chat'

interface UserMessageProps {
  message: Message
}

export function UserMessage({ message }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[70%] rounded-2xl bg-primary text-primary-foreground px-4 py-2.5 text-sm">
        {message.content}
      </div>
    </div>
  )
}

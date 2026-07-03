import { MessageList } from './MessageList'
import { InputArea } from './InputArea'
import { PermissionDialog } from '@/components/shared/PermissionDialog'

export function ChatView() {
  return (
    <div className="flex flex-1 flex-col min-h-0">
      <MessageList />
      <InputArea />
      <PermissionDialog />
    </div>
  )
}

import { ConversationList } from "@/components/features/conversation-list"
import { AppHeader } from "@/components/shared/app-header"

export default function HistoryPage() {
  return (
    <div className="flex flex-col h-full">
      <AppHeader subtitle="Conversation History" />
      <div className="flex-1 overflow-auto p-6 max-w-3xl mx-auto w-full">
        <ConversationList />
      </div>
    </div>
  )
}

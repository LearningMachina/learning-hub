import { ConversationList } from "@/components/features/conversation-list"

export default function HistoryPage() {
  return (
    <div className="flex flex-col h-full">
      <header className="border-b px-6 py-4">
        <h1 className="text-xl font-semibold tracking-tight">
          Conversation History
        </h1>
      </header>
      <div className="flex-1 overflow-auto p-6 max-w-3xl mx-auto w-full">
        <ConversationList />
      </div>
    </div>
  )
}

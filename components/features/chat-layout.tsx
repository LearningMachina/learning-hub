"use client"

import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { ProviderBadge } from "@/components/shared/provider-badge"
import { MessageList } from "@/components/shared/message-list"
import { ChatComposer } from "@/components/shared/chat-composer"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorAlert } from "@/components/shared/error-alert"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useChatStream } from "@/hooks/use-chat-stream"
import type { Message } from "@/types"

interface ChatLayoutProps {
  conversationId?: string
  initialMessages?: Message[]
}

export function ChatLayout({
  conversationId,
  initialMessages = [],
}: ChatLayoutProps) {
  const router = useRouter()

  const { messages, isStreaming, error, sendMessage, stopStreaming, setMessages } =
    useChatStream({
      onConversationCreated: (id) => {
        router.replace(`/c/${id}`, { scroll: false })
        window.dispatchEvent(new CustomEvent("conversation-created"))
      },
    })

  // Initialize with server-loaded messages
  const allMessages = messages.length > 0 ? messages : initialMessages

  function handleSend(question: string) {
    if (messages.length === 0 && initialMessages.length > 0) {
      setMessages(initialMessages)
    }
    sendMessage(question, conversationId)
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold tracking-tight">Learning Hub</h1>
        </div>
        <div className="flex items-center gap-2">
          <ProviderBadge />
          <ThemeToggle />
        </div>
      </header>

      {error && (
        <div className="px-4 pt-4">
          <ErrorAlert message={error} onRetry={() => sendMessage("", conversationId)} />
        </div>
      )}

      {allMessages.length === 0 ? (
        <EmptyState />
      ) : (
        <MessageList messages={allMessages} />
      )}

      <ChatComposer
        onSend={handleSend}
        onStop={stopStreaming}
        isStreaming={isStreaming}
      />
    </div>
  )
}

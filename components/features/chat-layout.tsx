"use client"

import { useRouter, usePathname } from "next/navigation"
import { AppHeader } from "@/components/shared/app-header"
import { MessageList } from "@/components/shared/message-list"
import { ChatComposer } from "@/components/shared/chat-composer"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorAlert } from "@/components/shared/error-alert"

import { useChatStream } from "@/hooks/use-chat-stream"
import { useRealtimeEvents } from "@/hooks/use-realtime-events"
import type { Message } from "@/types"

interface ChatLayoutProps {
  conversationId?: string
  conversationTitle?: string
  initialMessages?: Message[]
}

export function ChatLayout({
  conversationId,
  conversationTitle,
  initialMessages = [],
}: ChatLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()

  const { messages, isStreaming, error, sendMessage, stopStreaming, setMessages } =
    useChatStream({
      onConversationCreated: (id) => {
        router.replace(`/c/${id}`, { scroll: false })
        window.dispatchEvent(new CustomEvent("conversation-created"))
      },
    })

  // Extract the current conversation id from the URL (works even after redirect)
  const currentConvId =
    conversationId ??
    (pathname?.startsWith("/c/") ? pathname.split("/")[2] : undefined)

  // Listen for real-time messages from other clients (e.g., voice app)
  useRealtimeEvents({
    onMessageReceived: (eventConvId, message) => {
      // Only append messages for the currently viewed conversation
      if (!currentConvId || eventConvId !== currentConvId) return
      // Avoid duplicates — if streaming is active, the hook already manages messages
      if (isStreaming) return

      setMessages((prev: Message[]) => {
        // Seed from server-loaded messages if internal state is empty
        const base = prev.length > 0 ? prev : initialMessages
        if (base.some((m) => m.id === message.id)) return base
        return [
          ...base,
          {
            id: message.id,
            role: message.role,
            content: message.content,
            model: message.model ?? null,
            createdAt: new Date().toISOString(),
          },
        ]
      })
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
      <AppHeader subtitle={conversationTitle} />

      {error && (
        <div className="px-4 pt-4">
          <ErrorAlert message={error} onRetry={() => sendMessage("", conversationId)} />
        </div>
      )}

      {allMessages.length === 0 ? (
        <EmptyState />
      ) : (
        <MessageList
          messages={allMessages}
          streamingMessageId={
            isStreaming
              ? allMessages.findLast((m) => m.role === "assistant")?.id
              : undefined
          }
        />
      )}

      <ChatComposer
        onSend={handleSend}
        onStop={stopStreaming}
        isStreaming={isStreaming}
      />
    </div>
  )
}

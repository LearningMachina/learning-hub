import { ChatLayout } from "@/components/features/chat-layout"
import { ConversationNotFound } from "@/components/shared/conversation-not-found"
import type { Message } from "@/types"

interface ChatPageProps {
  params: Promise<{ id: string }>
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { id } = await params

  if (id === "new") {
    return <ChatLayout />
  }

  // Fetch existing conversation server-side
  let initialMessages: Message[] = []
  let conversationExists = true
  let conversationTitle: string | null = null
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    const res = await fetch(`${baseUrl}/api/conversations/${id}`, {
      cache: "no-store",
    })
    if (res.ok) {
      const data = (await res.json()) as {
        title?: string | null
        messages?: Array<{
          id: string
          role: string
          content: string
          model?: string | null
        }>
      }
      conversationTitle = data.title ?? null
      initialMessages =
        data.messages?.map((m) => ({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content,
          model: m.model,
        })) ?? []
    } else {
      conversationExists = false
    }
  } catch {
    conversationExists = false
  }

  if (!conversationExists) {
    return <ConversationNotFound />
  }

  return <ChatLayout conversationId={id} conversationTitle={conversationTitle ?? undefined} initialMessages={initialMessages} />
}

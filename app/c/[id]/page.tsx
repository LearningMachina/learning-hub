import { ChatLayout } from "@/components/features/chat-layout"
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
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    const res = await fetch(`${baseUrl}/api/conversations/${id}`, {
      cache: "no-store",
    })
    if (res.ok) {
      const data = (await res.json()) as {
        messages?: Array<{
          id: string
          role: string
          content: string
          model?: string | null
        }>
      }
      initialMessages =
        data.messages?.map((m) => ({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content,
          model: m.model,
        })) ?? []
    }
  } catch {
    // Fall through to empty state
  }

  return <ChatLayout conversationId={id} initialMessages={initialMessages} />
}

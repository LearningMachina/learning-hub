"use client"

import { useRef, useEffect } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageBubble } from "./message-bubble"
import type { Message } from "@/types"

interface MessageListProps {
  messages: Message[]
  streamingMessageId?: string
}

export function MessageList({ messages, streamingMessageId }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <ScrollArea className="flex-1 px-4" aria-live="polite">
      <div className="flex flex-col gap-4 py-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id ?? msg.content}
            message={msg}
            isStreaming={msg.id === streamingMessageId}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}

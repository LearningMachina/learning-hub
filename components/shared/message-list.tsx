"use client"

import { useRef, useEffect, useCallback } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageBubble } from "./message-bubble"
import type { Message } from "@/types"

interface MessageListProps {
  messages: Message[]
  streamingMessageId?: string
  onSourceClick?: (courseId: string, section?: string) => void
}

export function MessageList({ messages, streamingMessageId, onSourceClick }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const userScrolledUp = useRef(false)

  // Attach scroll listener to the actual scrolling viewport
  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    // The viewport is the first child with overflow:scroll (Base UI)
    const viewport = root.querySelector("[data-slot='scroll-area-viewport']") as HTMLElement | null
    if (!viewport) return

    function onScroll() {
      if (!viewport) return
      const atBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 100
      userScrolledUp.current = !atBottom
    }
    viewport.addEventListener("scroll", onScroll, { passive: true })
    return () => viewport.removeEventListener("scroll", onScroll)
  }, [])

  // Auto-scroll only when user is near the bottom
  const scrollToBottom = useCallback(() => {
    if (!userScrolledUp.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  return (
    <div ref={scrollRef} className="min-h-0 flex-1">
      <ScrollArea className="h-full px-4" aria-live="polite">
        <div className="flex flex-col gap-4 py-4">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id ?? msg.content}
              message={msg}
              isStreaming={msg.id === streamingMessageId}
              onSourceClick={onSourceClick}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
    </div>
  )
}

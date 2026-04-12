"use client"

import { useState, useCallback, useRef } from "react"
import type { Message } from "@/types"

interface UseChatStreamOptions {
  onConversationCreated?: (id: string) => void
}

interface UseChatStreamReturn {
  messages: Message[]
  isStreaming: boolean
  error: string | null
  sendMessage: (question: string, conversationId?: string) => void
  stopStreaming: () => void
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>
}

export function useChatStream(
  options: UseChatStreamOptions = {},
): UseChatStreamReturn {
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setIsStreaming(false)
  }, [])

  const sendMessage = useCallback(
    (question: string, conversationId?: string) => {
      setError(null)
      const userMsg: Message = {
        id: `temp_user_${Date.now()}`,
        role: "user",
        content: question,
      }
      const assistantMsg: Message = {
        id: `temp_assistant_${Date.now()}`,
        role: "assistant",
        content: "",
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setIsStreaming(true)

      const controller = new AbortController()
      abortRef.current = controller

      ;(async () => {
        try {
          const res = await fetch("/api/ask/stream", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, conversation_id: conversationId }),
            signal: controller.signal,
          })

          if (!res.ok) {
            const errorData = (await res.json().catch(() => ({}))) as {
              error?: string
            }
            throw new Error(errorData.error ?? `HTTP ${res.status}`)
          }

          const reader = res.body!.getReader()
          const decoder = new TextDecoder()

          let buffer = ""
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split("\n")
            buffer = lines.pop() ?? ""

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6)
                try {
                  const parsed = JSON.parse(data) as {
                    text?: string
                    conversation_id?: string
                    message_id?: string
                    full_text?: string
                    error?: string
                    sources?: Array<{ course_id: string; title: string; section: string; stage: string }>
                  }

                  if (parsed.text) {
                    setMessages((prev) =>
                      prev.map((m) =>
                        m.id === assistantMsg.id
                          ? { ...m, content: m.content + parsed.text }
                          : m,
                      ),
                    )
                  }

                  if (parsed.conversation_id && parsed.message_id) {
                    // Done event — attach sources to the assistant message
                    if (parsed.sources && parsed.sources.length > 0) {
                      setMessages((prev) =>
                        prev.map((m) =>
                          m.id === assistantMsg.id
                            ? { ...m, sources: parsed.sources }
                            : m,
                        ),
                      )
                    }
                    options.onConversationCreated?.(parsed.conversation_id)
                  }
                } catch {
                  // Ignore parse errors for non-JSON lines
                }
              }
            }
          }
        } catch (err) {
          if ((err as Error).name !== "AbortError") {
            setError((err as Error).message)
            setMessages((prev) =>
              prev.filter((m) => m.id !== assistantMsg.id),
            )
          }
        } finally {
          setIsStreaming(false)
          abortRef.current = null
        }
      })()
    },
    [options],
  )

  return { messages, isStreaming, error, sendMessage, stopStreaming, setMessages }
}

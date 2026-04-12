"use client"

import { useEffect, useRef, useCallback } from "react"

interface ConversationEventData {
  type: "conversation:created" | "conversation:updated"
  conversationId: string
  message?: {
    id: string
    role: "user" | "assistant"
    content: string
    voice_content?: string | null
    model?: string | null
  }
}

interface UseRealtimeEventsOptions {
  /** Called when any conversation is created or updated */
  onConversationCreated?: (conversationId: string) => void
  /** Called when a message is added to a specific conversation */
  onMessageReceived?: (
    conversationId: string,
    message: NonNullable<ConversationEventData["message"]>,
  ) => void
}

export function useRealtimeEvents(options: UseRealtimeEventsOptions = {}) {
  const optionsRef = useRef(options)
  optionsRef.current = options

  const connect = useCallback(() => {
    const es = new EventSource("/api/events")

    es.addEventListener("conversation:created", (e) => {
      try {
        const data = JSON.parse(e.data) as ConversationEventData
        optionsRef.current.onConversationCreated?.(data.conversationId)
      } catch {
        // Ignore malformed events
      }
    })

    es.addEventListener("conversation:updated", (e) => {
      try {
        const data = JSON.parse(e.data) as ConversationEventData
        if (data.message) {
          optionsRef.current.onMessageReceived?.(
            data.conversationId,
            data.message,
          )
        }
        // Also notify sidebar about the update
        optionsRef.current.onConversationCreated?.(data.conversationId)
      } catch {
        // Ignore malformed events
      }
    })

    return es
  }, [])

  useEffect(() => {
    const es = connect()

    // Auto-reconnect on error
    es.onerror = () => {
      es.close()
      // Reconnect after 3 seconds
      const timer = setTimeout(() => {
        const newEs = connect()
        cleanup = () => newEs.close()
      }, 3000)
      cleanup = () => {
        clearTimeout(timer)
      }
    }

    let cleanup = () => {
      es.close()
    }

    return () => cleanup()
  }, [connect])
}

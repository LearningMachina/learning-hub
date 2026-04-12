/**
 * In-memory pub/sub event bus for server-side real-time notifications.
 * Used to push conversation updates to connected SSE clients.
 */

export interface ConversationEvent {
  type: "conversation:created" | "conversation:updated"
  conversationId: string
  /** Included on "updated" events so clients showing this conversation can append */
  message?: {
    id: string
    role: "user" | "assistant"
    content: string
    voice_content?: string | null
    model?: string | null
  }
}

type Listener = (event: ConversationEvent) => void

class EventBus {
  private listeners = new Set<Listener>()

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  emit(event: ConversationEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event)
      } catch {
        // Don't let one listener crash others
      }
    }
  }

  get subscriberCount(): number {
    return this.listeners.size
  }
}

/** Singleton — survives hot reloads via globalThis */
const globalKey = "__learning_hub_event_bus__" as const

function getEventBus(): EventBus {
  const g = globalThis as unknown as Record<string, EventBus>
  if (!g[globalKey]) {
    g[globalKey] = new EventBus()
  }
  return g[globalKey]
}

export const eventBus = getEventBus()

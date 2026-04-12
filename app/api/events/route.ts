import { eventBus, type ConversationEvent } from "@/lib/events"

export const dynamic = "force-dynamic"

export async function GET() {
  const encoder = new TextEncoder()
  let cleanupFn: (() => void) | null = null

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(": connected\n\n"))

      const unsubscribe = eventBus.subscribe((event: ConversationEvent) => {
        try {
          controller.enqueue(
            encoder.encode(
              `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`,
            ),
          )
        } catch {
          unsubscribe()
        }
      })

      const keepalive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": keepalive\n\n"))
        } catch {
          clearInterval(keepalive)
        }
      }, 30_000)

      cleanupFn = () => {
        unsubscribe()
        clearInterval(keepalive)
      }
    },
    cancel() {
      cleanupFn?.()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}

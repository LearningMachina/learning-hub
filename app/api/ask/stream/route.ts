import { NextRequest } from "next/server"
import { AskSchema } from "@/lib/validations/ask"
import { createLlmProvider } from "@/lib/llm"
import {
  createConversation,
  getConversation,
  addMessage,
} from "@/lib/db/queries"
import { eventBus } from "@/lib/events"
import { toVoiceText } from "@/lib/voice-adapter"
import { retrieveChunks, buildRagContext, extractSources } from "@/lib/rag"

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const parsed = AskSchema.safeParse(body)
  if (!parsed.success) {
    return new Response(
      JSON.stringify({
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    )
  }

  const { question, conversation_id, model } = parsed.data

  try {
    // Load or create conversation
    let convId = conversation_id
    let isNew = false
    if (convId) {
      const existing = await getConversation(convId)
      if (!existing) {
        return new Response(
          JSON.stringify({ error: "Conversation not found" }),
          { status: 404, headers: { "Content-Type": "application/json" } },
        )
      }
    } else {
      const title = question.slice(0, 80)
      const conv = await createConversation(title)
      convId = conv.id
      isNew = true
    }

    // Store user message
    const userMsg = await addMessage(convId, "user", question)

    if (isNew) {
      eventBus.emit({
        type: "conversation:created",
        conversationId: convId,
      })
    }
    eventBus.emit({
      type: "conversation:updated",
      conversationId: convId,
      message: { id: userMsg.id, role: "user", content: question },
    })

    // Retrieve relevant course material
    let ragContext = ""
    let sources: Array<{ course_id: string; title: string; section: string; stage: string }> = []
    try {
      const chunks = await retrieveChunks(question)
      if (chunks.length > 0) {
        ragContext = buildRagContext(chunks)
        sources = extractSources(chunks)
      }
    } catch {
      // RAG failure is non-fatal
    }

    // Get context for follow-up conversations
    const context =
      convId && !isNew
        ? ((await getConversation(convId))?.messages.map((m) => ({
            ...m,
            role: m.role as "user" | "assistant",
          })) ?? [])
        : []

    const provider = createLlmProvider()
    const stream = provider.askStream(question, context, ragContext || undefined)

    // Build SSE ReadableStream
    let fullAnswer = ""
    const finalConvId = convId
    const finalModel = model ?? undefined
    const finalSources = sources

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            fullAnswer += chunk
            controller.enqueue(
              encoder.encode(`event: chunk\ndata: ${JSON.stringify({ text: chunk })}\n\n`),
            )
          }

          // Store completed answer with voice content
          const voiceText = toVoiceText(fullAnswer)
          const msg = await addMessage(finalConvId, "assistant", fullAnswer, finalModel, undefined, voiceText)

          eventBus.emit({
            type: "conversation:updated",
            conversationId: finalConvId,
            message: {
              id: msg.id,
              role: "assistant",
              content: fullAnswer,
              voice_content: voiceText,
              model: finalModel,
            },
          })

          controller.enqueue(
            encoder.encode(
              `event: done\ndata: ${JSON.stringify({
                conversation_id: finalConvId,
                message_id: msg.id,
                full_text: fullAnswer,
                voice_text: voiceText,
                sources: finalSources,
              })}\n\n`,
            ),
          )
          controller.close()
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `event: error\ndata: ${JSON.stringify({ error: (err as Error).message })}\n\n`,
            ),
          )
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Stream failed", details: (err as Error).message }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    )
  }
}

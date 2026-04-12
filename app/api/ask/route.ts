import { NextRequest, NextResponse } from "next/server"
import { AskSchema } from "@/lib/validations/ask"
import { createLlmProvider } from "@/lib/llm"
import {
  createConversation,
  getConversation,
  addMessage,
} from "@/lib/db/queries"
import { eventBus } from "@/lib/events"
import { toVoiceText } from "@/lib/voice-adapter"

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = AskSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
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
        return NextResponse.json(
          { error: "Conversation not found" },
          { status: 404 },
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

    // Call LLM
    const provider = createLlmProvider()
    const context = convId && !isNew
      ? (await getConversation(convId))?.messages.map((m) => ({
          ...m,
          role: m.role as "user" | "assistant",
        })) ?? []
      : []
    const answer = await provider.ask(question, context)

    // Store assistant message with voice content
    const voiceAnswer = toVoiceText(answer)
    const assistantMsg = await addMessage(convId, "assistant", answer, model ?? undefined, undefined, voiceAnswer)

    eventBus.emit({
      type: "conversation:updated",
      conversationId: convId,
      message: {
        id: assistantMsg.id,
        role: "assistant",
        content: answer,
        voice_content: voiceAnswer,
        model: model ?? undefined,
      },
    })

    return NextResponse.json({
      answer,
      voice_answer: voiceAnswer,
      conversation_id: convId,
      message_id: assistantMsg.id,
    })
  } catch (err) {
    return NextResponse.json(
      { error: "LLM request failed", details: (err as Error).message },
      { status: 502 },
    )
  }
}

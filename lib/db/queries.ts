import { eq, desc, count, sql } from "drizzle-orm"
import { getDb } from "./index"
import { conversations, messages } from "./schema"

function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10)
  return `${prefix}_${random}`
}

export async function createConversation(title?: string) {
  const db = getDb()
  const id = generateId("conv")
  const [row] = await db
    .insert(conversations)
    .values({ id, title: title ?? null })
    .returning()
  return row!
}

export async function getConversation(id: string) {
  const db = getDb()
  const conv = await db.query.conversations.findFirst({
    where: eq(conversations.id, id),
  })
  if (!conv) return null

  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt)

  return { ...conv, messages: msgs }
}

export async function listConversations(limit = 20, offset = 0) {
  const db = getDb()

  const rows = await db
    .select({
      id: conversations.id,
      title: conversations.title,
      messageCount: count(messages.id),
      createdAt: conversations.createdAt,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .leftJoin(messages, eq(conversations.id, messages.conversationId))
    .groupBy(conversations.id)
    .orderBy(desc(conversations.updatedAt))
    .limit(limit)
    .offset(offset)

  const [totalRow] = await db
    .select({ total: count() })
    .from(conversations)

  return {
    conversations: rows.map((r) => ({
      id: r.id,
      title: r.title,
      message_count: r.messageCount,
      created_at: r.createdAt.toISOString(),
      updated_at: r.updatedAt.toISOString(),
    })),
    total: totalRow?.total ?? 0,
    limit,
    offset,
  }
}

export async function deleteConversation(id: string): Promise<boolean> {
  const db = getDb()
  const result = await db.delete(conversations).where(eq(conversations.id, id)).returning()
  return result.length > 0
}

export async function addMessage(
  conversationId: string,
  role: "user" | "assistant",
  content: string,
  model?: string,
  usage?: { prompt_tokens?: number; completion_tokens?: number },
  voiceContent?: string,
) {
  const db = getDb()
  const id = generateId("msg")
  const [row] = await db
    .insert(messages)
    .values({
      id,
      conversationId,
      role,
      content,
      voiceContent: voiceContent ?? null,
      model: model ?? null,
      promptTokens: usage?.prompt_tokens ?? null,
      completionTokens: usage?.completion_tokens ?? null,
    })
    .returning()

  // Update conversation's updatedAt
  await db
    .update(conversations)
    .set({ updatedAt: sql`now()` })
    .where(eq(conversations.id, conversationId))

  return row!
}

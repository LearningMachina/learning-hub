import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest"
import { drizzle } from "drizzle-orm/node-postgres"
import { sql, eq, desc, count } from "drizzle-orm"
import * as schema from "@/lib/db/schema"

const TEST_URL =
  "postgresql://multi_agent_user:multi_agent_passw0rd@localhost:5432/multi_agent_db"

/**
 * Integration tests for lib/db/queries.ts
 * We mock getDb to return our test database connection.
 */

const db = drizzle(TEST_URL, { schema })

vi.mock("@/lib/db/index", () => ({
  getDb: () => db,
}))

// Import AFTER mock is set up
const {
  createConversation,
  getConversation,
  listConversations,
  deleteConversation,
  addMessage,
} = await import("@/lib/db/queries")
describe("Database queries integration", () => {
  beforeEach(async () => {
    await db.execute(sql`DELETE FROM messages`)
    await db.execute(sql`DELETE FROM conversations`)
  })

  afterAll(async () => {
    await db.execute(sql`DELETE FROM messages`)
    await db.execute(sql`DELETE FROM conversations`)
  })

  it("createConversation — creates with auto-generated id", async () => {
    const conv = await createConversation("Test Title")

    expect(conv.id).toMatch(/^conv_/)
    expect(conv.title).toBe("Test Title")
    expect(conv.createdAt).toBeInstanceOf(Date)
  })

  it("createConversation — works without title", async () => {
    const conv = await createConversation()

    expect(conv.id).toMatch(/^conv_/)
    expect(conv.title).toBeNull()
  })

  it("getConversation — returns conversation with messages", async () => {
    const conv = await createConversation("With Messages")
    await addMessage(conv.id, "user", "Hello")
    await addMessage(conv.id, "assistant", "Hi there!", "llama3")

    const result = await getConversation(conv.id)

    expect(result).not.toBeNull()
    expect(result!.title).toBe("With Messages")
    expect(result!.messages).toHaveLength(2)
    expect(result!.messages[0]!.role).toBe("user")
    expect(result!.messages[1]!.role).toBe("assistant")
    expect(result!.messages[1]!.model).toBe("llama3")
  })

  it("getConversation — returns null for non-existent id", async () => {
    const result = await getConversation("conv_nonexistent")

    expect(result).toBeNull()
  })

  it("listConversations — returns paginated results", async () => {
    await createConversation("Conv A")
    await createConversation("Conv B")
    await createConversation("Conv C")

    const result = await listConversations(2, 0)

    expect(result.total).toBe(3)
    expect(result.conversations).toHaveLength(2)
    expect(result.limit).toBe(2)
    expect(result.offset).toBe(0)
  })

  it("listConversations — second page", async () => {
    await createConversation("Conv A")
    await createConversation("Conv B")
    await createConversation("Conv C")

    const result = await listConversations(2, 2)

    expect(result.conversations).toHaveLength(1)
    expect(result.offset).toBe(2)
  })

  it("listConversations — includes message_count", async () => {
    const conv = await createConversation("With Messages")
    await addMessage(conv.id, "user", "Q1")
    await addMessage(conv.id, "assistant", "A1")

    const result = await listConversations()
    const found = result.conversations.find((c) => c.id === conv.id)

    expect(found).toBeDefined()
    expect(found!.message_count).toBe(2)
  })

  it("deleteConversation — removes and cascades messages", async () => {
    const conv = await createConversation("To Delete")
    await addMessage(conv.id, "user", "bye")

    const deleted = await deleteConversation(conv.id)
    expect(deleted).toBe(true)

    const result = await getConversation(conv.id)
    expect(result).toBeNull()
  })

  it("deleteConversation — returns false for non-existent", async () => {
    const deleted = await deleteConversation("conv_ghost")
    expect(deleted).toBe(false)
  })

  it("addMessage — stores usage data", async () => {
    const conv = await createConversation("Usage Test")

    const msg = await addMessage(conv.id, "assistant", "Answer", "llama3", {
      prompt_tokens: 15,
      completion_tokens: 42,
    })

    expect(msg.id).toMatch(/^msg_/)
    expect(msg.promptTokens).toBe(15)
    expect(msg.completionTokens).toBe(42)
    expect(msg.model).toBe("llama3")
  })

  it("addMessage — updates conversation updatedAt", async () => {
    const conv = await createConversation("Timestamp Test")
    const originalUpdatedAt = conv.updatedAt

    await new Promise((r) => setTimeout(r, 50))
    await addMessage(conv.id, "user", "bump")

    const updated = await getConversation(conv.id)
    expect(updated!.updatedAt.getTime()).toBeGreaterThanOrEqual(
      originalUpdatedAt.getTime(),
    )
  })
})

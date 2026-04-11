import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest"
import { drizzle } from "drizzle-orm/node-postgres"
import { sql } from "drizzle-orm"
import * as schema from "@/lib/db/schema"

const TEST_URL =
  "postgresql://multi_agent_user:multi_agent_passw0rd@localhost:5432/multi_agent_db"

function createTestDb() {
  return drizzle(TEST_URL, { schema })
}

describe("Database schema integration", () => {
  const db = createTestDb()

  beforeEach(async () => {
    await db.execute(sql`DELETE FROM messages`)
    await db.execute(sql`DELETE FROM conversations`)
  })

  afterAll(async () => {
    await db.execute(sql`DELETE FROM messages`)
    await db.execute(sql`DELETE FROM conversations`)
  })

  describe("conversations table", () => {
    it("inserts and retrieves a conversation", async () => {
      const [row] = await db
        .insert(schema.conversations)
        .values({ id: "conv_test1", title: "Hello World" })
        .returning()

      expect(row).toBeDefined()
      expect(row!.id).toBe("conv_test1")
      expect(row!.title).toBe("Hello World")
      expect(row!.createdAt).toBeInstanceOf(Date)
      expect(row!.updatedAt).toBeInstanceOf(Date)
    })

    it("allows null title", async () => {
      const [row] = await db
        .insert(schema.conversations)
        .values({ id: "conv_test2" })
        .returning()

      expect(row!.title).toBeNull()
    })

    it("rejects duplicate primary key", async () => {
      await db.insert(schema.conversations).values({ id: "conv_dup" }).returning()
      await expect(
        db.insert(schema.conversations).values({ id: "conv_dup" }).returning(),
      ).rejects.toThrow()
    })
  })

  describe("messages table", () => {
    it("inserts a user message linked to a conversation", async () => {
      await db
        .insert(schema.conversations)
        .values({ id: "conv_msg1" })

      const [msg] = await db
        .insert(schema.messages)
        .values({
          id: "msg_test1",
          conversationId: "conv_msg1",
          role: "user",
          content: "What is GPIO?",
        })
        .returning()

      expect(msg!.id).toBe("msg_test1")
      expect(msg!.role).toBe("user")
      expect(msg!.content).toBe("What is GPIO?")
      expect(msg!.model).toBeNull()
    })

    it("inserts an assistant message with model and usage", async () => {
      await db
        .insert(schema.conversations)
        .values({ id: "conv_msg2" })

      const [msg] = await db
        .insert(schema.messages)
        .values({
          id: "msg_test2",
          conversationId: "conv_msg2",
          role: "assistant",
          content: "GPIO stands for...",
          model: "llama3",
          promptTokens: 10,
          completionTokens: 25,
        })
        .returning()

      expect(msg!.model).toBe("llama3")
      expect(msg!.promptTokens).toBe(10)
      expect(msg!.completionTokens).toBe(25)
    })

    it("rejects invalid role via check constraint", async () => {
      await db
        .insert(schema.conversations)
        .values({ id: "conv_msg3" })

      await expect(
        db.insert(schema.messages).values({
          id: "msg_bad_role",
          conversationId: "conv_msg3",
          role: "system",
          content: "hack",
        }),
      ).rejects.toThrow()
    })

    it("rejects message with non-existent conversation_id (FK)", async () => {
      await expect(
        db.insert(schema.messages).values({
          id: "msg_orphan",
          conversationId: "conv_nonexistent",
          role: "user",
          content: "orphan",
        }),
      ).rejects.toThrow()
    })

    it("cascades delete — removing conversation deletes its messages", async () => {
      await db
        .insert(schema.conversations)
        .values({ id: "conv_cascade" })
      await db.insert(schema.messages).values([
        { id: "msg_c1", conversationId: "conv_cascade", role: "user", content: "Q1" },
        { id: "msg_c2", conversationId: "conv_cascade", role: "assistant", content: "A1" },
      ])

      await db.delete(schema.conversations).where(
        sql`${schema.conversations.id} = 'conv_cascade'`,
      )

      const remaining = await db
        .select()
        .from(schema.messages)
        .where(sql`${schema.messages.conversationId} = 'conv_cascade'`)

      expect(remaining).toHaveLength(0)
    })
  })

  describe("indexes and ordering", () => {
    it("messages are queryable by conversation_id ordered by created_at", async () => {
      await db
        .insert(schema.conversations)
        .values({ id: "conv_order" })

      await db.insert(schema.messages).values([
        { id: "msg_o1", conversationId: "conv_order", role: "user", content: "First" },
        { id: "msg_o2", conversationId: "conv_order", role: "assistant", content: "Second" },
        { id: "msg_o3", conversationId: "conv_order", role: "user", content: "Third" },
      ])

      const msgs = await db
        .select()
        .from(schema.messages)
        .where(sql`${schema.messages.conversationId} = 'conv_order'`)
        .orderBy(schema.messages.createdAt)

      expect(msgs).toHaveLength(3)
      expect(msgs[0]!.content).toBe("First")
      expect(msgs[2]!.content).toBe("Third")
    })
  })
})

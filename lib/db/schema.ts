import { pgTable, text, integer, timestamp, index, check, jsonb } from "drizzle-orm/pg-core"
import { vector } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  title: text("title"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    content: text("content").notNull(),
    voiceContent: text("voice_content"),
    model: text("model"),
    promptTokens: integer("prompt_tokens"),
    completionTokens: integer("completion_tokens"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_messages_conversation").on(table.conversationId, table.createdAt),
    check("messages_role_check", sql`${table.role} IN ('user', 'assistant')`),
  ],
)

export const courses = pgTable(
  "courses",
  {
    id: text("id").primaryKey(),
    language: text("language").notNull(),
    stage: text("stage").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    filePath: text("file_path").notNull(),
    content: text("content").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_courses_language").on(table.language),
    index("idx_courses_stage").on(table.language, table.stage),
  ],
)

export const courseChunks = pgTable(
  "course_chunks",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    section: text("section").notNull(),
    content: text("content").notNull(),
    tokenCount: integer("token_count"),
    embedding: vector("embedding", { dimensions: 768 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_chunks_course").on(table.courseId),
  ],
)

import { describe, it, expect } from "vitest"
import { AskSchema } from "@/lib/validations/ask"

describe("AskSchema", () => {
  it("accepts valid input", () => {
    const result = AskSchema.safeParse({ question: "What is GPIO?" })
    expect(result.success).toBe(true)
  })

  it("accepts input with optional fields", () => {
    const result = AskSchema.safeParse({
      question: "What is GPIO?",
      conversation_id: "conv_123",
      model: "llama3",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing question", () => {
    const result = AskSchema.safeParse({})
    expect(result.success).toBe(false)
  })

  it("rejects empty question", () => {
    const result = AskSchema.safeParse({ question: "" })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("required")
    }
  })

  it("rejects question over 4000 chars", () => {
    const result = AskSchema.safeParse({ question: "a".repeat(4001) })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("4000")
    }
  })
})

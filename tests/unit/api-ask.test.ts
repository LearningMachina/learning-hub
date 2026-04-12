import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

vi.mock("@/lib/llm", () => ({
  createLlmProvider: vi.fn(),
}))

vi.mock("@/lib/db/queries", () => ({
  createConversation: vi.fn(),
  getConversation: vi.fn(),
  addMessage: vi.fn(),
}))

import { POST } from "@/app/api/ask/route"
import { createLlmProvider } from "@/lib/llm"
import { createConversation, getConversation, addMessage } from "@/lib/db/queries"

function makeRequest(body: Record<string, unknown>) {
  return new NextRequest("http://localhost:3000/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

describe("POST /api/ask", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns 400 for missing question", async () => {
    const response = await POST(makeRequest({}))
    expect(response.status).toBe(400)
  })

  it("returns 400 for empty question", async () => {
    const response = await POST(makeRequest({ question: "" }))
    expect(response.status).toBe(400)
  })

  it("creates new conversation and returns answer", async () => {
    vi.mocked(createConversation).mockResolvedValue({
      id: "conv_abc",
      title: "Test",
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    vi.mocked(addMessage)
      .mockResolvedValueOnce({
        id: "msg_q1",
        conversationId: "conv_abc",
        role: "user",
        content: "What is GPIO?",
        model: null,
        promptTokens: null,
        completionTokens: null,
        voiceContent: null,
        createdAt: new Date(),
      })
      .mockResolvedValueOnce({
        id: "msg_a1",
        conversationId: "conv_abc",
        role: "assistant",
        content: "GPIO is...",
        model: null,
        promptTokens: null,
        completionTokens: null,
        voiceContent: null,
        createdAt: new Date(),
      })
    vi.mocked(createLlmProvider).mockReturnValue({
      ask: vi.fn().mockResolvedValue("GPIO is..."),
      askStream: vi.fn(),
      listModels: vi.fn(),
      healthCheck: vi.fn(),
    })

    const response = await POST(makeRequest({ question: "What is GPIO?" }))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.answer).toBe("GPIO is...")
    expect(data.conversation_id).toBe("conv_abc")
    expect(data.message_id).toBe("msg_a1")
  })

  it("returns 404 for non-existent conversation_id", async () => {
    vi.mocked(getConversation).mockResolvedValue(null)

    const response = await POST(
      makeRequest({ question: "Follow up", conversation_id: "conv_missing" }),
    )
    expect(response.status).toBe(404)
  })

  it("returns 502 when LLM fails", async () => {
    vi.mocked(createConversation).mockResolvedValue({
      id: "conv_err",
      title: "Err",
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    vi.mocked(addMessage).mockResolvedValue({
      id: "msg_e1",
      conversationId: "conv_err",
      role: "user",
      content: "fail",
      model: null,
      promptTokens: null,
      completionTokens: null,
        voiceContent: null,
      createdAt: new Date(),
    })
    vi.mocked(createLlmProvider).mockReturnValue({
      ask: vi.fn().mockRejectedValue(new Error("Timeout")),
      askStream: vi.fn(),
      listModels: vi.fn(),
      healthCheck: vi.fn(),
    })

    const response = await POST(makeRequest({ question: "fail" }))
    expect(response.status).toBe(502)
  })
})

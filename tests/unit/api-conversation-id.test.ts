import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

vi.mock("@/lib/db/queries", () => ({
  getConversation: vi.fn(),
  deleteConversation: vi.fn(),
}))

import { GET, DELETE } from "@/app/api/conversations/[id]/route"
import { getConversation, deleteConversation } from "@/lib/db/queries"

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

describe("GET /api/conversations/:id", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns conversation with messages", async () => {
    vi.mocked(getConversation).mockResolvedValue({
      id: "conv_1",
      title: "Test",
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [
        {
          id: "msg_1",
          conversationId: "conv_1",
          role: "user",
          content: "Hello",
          model: null,
          promptTokens: null,
          completionTokens: null,
          voiceContent: null,
          createdAt: new Date(),
        },
      ],
    })

    const request = new NextRequest("http://localhost:3000/api/conversations/conv_1")
    const response = await GET(request, makeParams("conv_1"))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.id).toBe("conv_1")
    expect(data.messages).toHaveLength(1)
  })

  it("returns 404 for non-existent conversation", async () => {
    vi.mocked(getConversation).mockResolvedValue(null)

    const request = new NextRequest("http://localhost:3000/api/conversations/conv_missing")
    const response = await GET(request, makeParams("conv_missing"))

    expect(response.status).toBe(404)
  })
})

describe("DELETE /api/conversations/:id", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns 204 on successful delete", async () => {
    vi.mocked(deleteConversation).mockResolvedValue(true)

    const request = new NextRequest("http://localhost:3000/api/conversations/conv_1", {
      method: "DELETE",
    })
    const response = await DELETE(request, makeParams("conv_1"))

    expect(response.status).toBe(204)
  })

  it("returns 404 when conversation not found", async () => {
    vi.mocked(deleteConversation).mockResolvedValue(false)

    const request = new NextRequest("http://localhost:3000/api/conversations/conv_ghost", {
      method: "DELETE",
    })
    const response = await DELETE(request, makeParams("conv_ghost"))

    expect(response.status).toBe(404)
  })
})

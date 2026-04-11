import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

vi.mock("@/lib/db/queries", () => ({
  listConversations: vi.fn(),
  getConversation: vi.fn(),
  deleteConversation: vi.fn(),
}))

import { GET } from "@/app/api/conversations/route"
import { listConversations } from "@/lib/db/queries"

describe("GET /api/conversations", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns paginated conversations with defaults", async () => {
    vi.mocked(listConversations).mockResolvedValue({
      conversations: [],
      total: 0,
      limit: 20,
      offset: 0,
    })

    const request = new NextRequest("http://localhost:3000/api/conversations")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.conversations).toEqual([])
    expect(data.total).toBe(0)
    expect(listConversations).toHaveBeenCalledWith(20, 0)
  })

  it("passes custom limit and offset", async () => {
    vi.mocked(listConversations).mockResolvedValue({
      conversations: [],
      total: 50,
      limit: 10,
      offset: 20,
    })

    const request = new NextRequest(
      "http://localhost:3000/api/conversations?limit=10&offset=20",
    )
    const response = await GET(request)

    expect(response.status).toBe(200)
    expect(listConversations).toHaveBeenCalledWith(10, 20)
  })

  it("clamps limit to max 100", async () => {
    vi.mocked(listConversations).mockResolvedValue({
      conversations: [],
      total: 0,
      limit: 100,
      offset: 0,
    })

    const request = new NextRequest(
      "http://localhost:3000/api/conversations?limit=999",
    )
    await GET(request)

    expect(listConversations).toHaveBeenCalledWith(100, 0)
  })
})

import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/llm", () => ({
  createLlmProvider: vi.fn(),
}))

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(),
}))

import { GET } from "@/app/api/health/route"
import { createLlmProvider } from "@/lib/llm"
import { getDb } from "@/lib/db"

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns healthy when both LLM and DB are connected", async () => {
    vi.mocked(createLlmProvider).mockReturnValue({
      healthCheck: vi.fn().mockResolvedValue({ status: "connected" }),
      ask: vi.fn(),
      askStream: vi.fn(),
      listModels: vi.fn(),
    })
    vi.mocked(getDb).mockReturnValue({
      execute: vi.fn().mockResolvedValue([{ "?column?": 1 }]),
    } as never)

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.status).toBe("healthy")
    expect(data.llm.status).toBe("connected")
    expect(data.db.status).toBe("connected")
    expect(data.version).toBe("0.1.0")
  })

  it("returns degraded when LLM is down", async () => {
    vi.mocked(createLlmProvider).mockReturnValue({
      healthCheck: vi
        .fn()
        .mockResolvedValue({ status: "error", message: "ECONNREFUSED" }),
      ask: vi.fn(),
      askStream: vi.fn(),
      listModels: vi.fn(),
    })
    vi.mocked(getDb).mockReturnValue({
      execute: vi.fn().mockResolvedValue([]),
    } as never)

    const response = await GET()
    const data = await response.json()

    expect(data.status).toBe("degraded")
    expect(data.llm.status).toBe("error")
  })

  it("returns degraded when DB is down", async () => {
    vi.mocked(createLlmProvider).mockReturnValue({
      healthCheck: vi.fn().mockResolvedValue({ status: "connected" }),
      ask: vi.fn(),
      askStream: vi.fn(),
      listModels: vi.fn(),
    })
    vi.mocked(getDb).mockReturnValue({
      execute: vi.fn().mockRejectedValue(new Error("Connection refused")),
    } as never)

    const response = await GET()
    const data = await response.json()

    expect(data.status).toBe("degraded")
    expect(data.db.status).toBe("error")
    expect(data.db.message).toBe("Connection refused")
  })
})

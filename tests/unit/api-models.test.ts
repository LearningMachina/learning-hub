import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/llm", () => ({
  createLlmProvider: vi.fn(),
}))

import { GET } from "@/app/api/models/route"
import { createLlmProvider } from "@/lib/llm"

describe("GET /api/models", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns models from provider", async () => {
    vi.mocked(createLlmProvider).mockReturnValue({
      listModels: vi.fn().mockResolvedValue([
        { id: "llama3", name: "llama3", provider: "ollama" },
        { id: "mistral", name: "mistral", provider: "ollama" },
      ]),
      ask: vi.fn(),
      askStream: vi.fn(),
      healthCheck: vi.fn(),
    })

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.models).toHaveLength(2)
    expect(data.default_model).toBeDefined()
  })

  it("returns 502 when provider throws", async () => {
    vi.mocked(createLlmProvider).mockImplementation(() => {
      throw new Error("Unknown provider")
    })

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(502)
    expect(data.error).toBe("Unknown provider")
  })
})

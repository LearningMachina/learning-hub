import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

describe("createLlmProvider", () => {
  const originalEnv = process.env

  beforeEach(() => {
    vi.resetModules()
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it("returns OllamaProvider for ollama", async () => {
    process.env.LLM_PROVIDER = "ollama"
    const { createLlmProvider } = await import("@/lib/llm/index")
    const provider = createLlmProvider()
    expect(provider.constructor.name).toBe("OllamaProvider")
  })

  it("returns GeminiProvider for gemini", async () => {
    process.env.LLM_PROVIDER = "gemini"
    process.env.GEMINI_API_KEY = "test-key"
    const { createLlmProvider } = await import("@/lib/llm/index")
    const provider = createLlmProvider()
    expect(provider.constructor.name).toBe("GeminiProvider")
  })

  it("throws for unknown provider", async () => {
    process.env.LLM_PROVIDER = "unknown"
    const { createLlmProvider } = await import("@/lib/llm/index")
    expect(() => createLlmProvider()).toThrow("Unknown LLM_PROVIDER: unknown")
  })
})

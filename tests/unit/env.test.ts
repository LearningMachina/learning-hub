import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

describe("env", () => {
  const originalEnv = process.env

  beforeEach(() => {
    vi.resetModules()
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it("uses defaults when no env vars set", async () => {
    delete process.env.PORT
    delete process.env.DATABASE_URL
    delete process.env.LLM_PROVIDER
    delete process.env.OLLAMA_BASE_URL
    delete process.env.OLLAMA_MODEL
    delete process.env.GEMINI_API_KEY
    delete process.env.GEMINI_MODEL
    delete process.env.LLM_TIMEOUT_MS

    const { env } = await import("@/lib/env")
    expect(env.PORT).toBe(3000)
    expect(env.LLM_PROVIDER).toBe("ollama")
    expect(env.OLLAMA_MODEL).toBe("llama3.2")
    expect(env.LLM_TIMEOUT_MS).toBe(30000)
  })

  it("parses custom env vars", async () => {
    process.env.PORT = "4000"
    process.env.LLM_PROVIDER = "gemini"
    process.env.GEMINI_API_KEY = "test-key"
    process.env.LLM_TIMEOUT_MS = "60000"

    const { env } = await import("@/lib/env")
    expect(env.PORT).toBe(4000)
    expect(env.LLM_PROVIDER).toBe("gemini")
    expect(env.GEMINI_API_KEY).toBe("test-key")
    expect(env.LLM_TIMEOUT_MS).toBe(60000)
  })

  it("throws on invalid LLM_PROVIDER", async () => {
    process.env.LLM_PROVIDER = "invalid"

    await expect(import("@/lib/env")).rejects.toThrow("Invalid environment variables")
  })
})

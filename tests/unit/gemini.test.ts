import { describe, it, expect, vi, beforeEach } from "vitest"
import { GeminiProvider } from "@/lib/llm/gemini"

describe("GeminiProvider", () => {
  let provider: GeminiProvider

  beforeEach(() => {
    provider = new GeminiProvider("test-api-key", "gemini-2.5-flash", 5000)
  })

  describe("ask", () => {
    it("returns response text", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: "A GPIO pin is..." }] } }],
          }),
        }),
      )
      const result = await provider.ask("What is GPIO?", [])
      expect(result).toBe("A GPIO pin is...")
    })

    it("throws on HTTP error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: false, status: 429, statusText: "Too Many Requests" }),
      )
      await expect(provider.ask("fail", [])).rejects.toThrow("Gemini error: 429")
    })
  })

  describe("listModels", () => {
    it("returns static model list", async () => {
      const models = await provider.listModels()
      expect(models).toHaveLength(2)
      expect(models[0]?.provider).toBe("gemini")
    })
  })

  describe("healthCheck", () => {
    it("returns connected on success", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }))
      const result = await provider.healthCheck()
      expect(result.status).toBe("connected")
    })

    it("returns error on network failure", async () => {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")))
      const result = await provider.healthCheck()
      expect(result.status).toBe("error")
      expect(result.message).toBe("Network error")
    })
  })
})

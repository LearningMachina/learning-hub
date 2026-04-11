import { describe, it, expect, vi, beforeEach } from "vitest"
import { OllamaProvider } from "@/lib/llm/ollama"

describe("OllamaProvider", () => {
  let provider: OllamaProvider

  beforeEach(() => {
    provider = new OllamaProvider("http://localhost:11434", "llama3", 5000)
  })

  describe("ask", () => {
    it("returns response content", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({ message: { content: "GPIO is a pin." } }),
        }),
      )
      const result = await provider.ask("What is GPIO?", [])
      expect(result).toBe("GPIO is a pin.")
    })

    it("throws on HTTP error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: "Internal Server Error" }),
      )
      await expect(provider.ask("fail", [])).rejects.toThrow("Ollama error: 500")
    })
  })

  describe("listModels", () => {
    it("returns parsed models", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({ models: [{ name: "llama3" }, { name: "mistral" }] }),
        }),
      )
      const models = await provider.listModels()
      expect(models).toHaveLength(2)
      expect(models[0]).toEqual({ id: "llama3", name: "llama3", provider: "ollama" })
    })

    it("returns empty on error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: "Error" }),
      )
      const models = await provider.listModels()
      expect(models).toEqual([])
    })
  })

  describe("healthCheck", () => {
    it("returns connected on success", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }))
      const result = await provider.healthCheck()
      expect(result.status).toBe("connected")
    })

    it("returns error on failure", async () => {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")))
      const result = await provider.healthCheck()
      expect(result.status).toBe("error")
      expect(result.message).toBe("ECONNREFUSED")
    })
  })
})

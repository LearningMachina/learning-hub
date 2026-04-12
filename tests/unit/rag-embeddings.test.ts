import { describe, it, expect, vi, beforeEach } from "vitest"
import { embed, embedBatch } from "@/lib/rag/embeddings"

describe("embeddings", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          embeddings: [[0.1, 0.2, 0.3]],
        }),
      }),
    )
  })

  describe("embed", () => {
    it("returns embedding vector for a single text", async () => {
      const result = await embed("test query")
      expect(result).toEqual([0.1, 0.2, 0.3])
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/embed"),
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining("test query"),
        }),
      )
    })

    it("throws on API error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 500,
          statusText: "Internal Server Error",
        }),
      )
      await expect(embed("fail")).rejects.toThrow()
    })
  })

  describe("embedBatch", () => {
    it("returns embeddings for multiple texts", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            embeddings: [
              [0.1, 0.2, 0.3],
              [0.4, 0.5, 0.6],
            ],
          }),
        }),
      )
      const result = await embedBatch(["text1", "text2"])
      expect(result).toEqual([
        [0.1, 0.2, 0.3],
        [0.4, 0.5, 0.6],
      ])
    })

    it("returns empty array for empty input", async () => {
      const result = await embedBatch([])
      expect(result).toEqual([])
    })
  })
})

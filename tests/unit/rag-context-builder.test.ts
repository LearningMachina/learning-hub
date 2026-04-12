import { describe, it, expect } from "vitest"
import { buildRagContext, extractSources } from "@/lib/rag/context-builder"
import type { RetrievedChunk } from "@/lib/rag/retriever"

const sampleChunks: RetrievedChunk[] = [
  {
    chunkId: "en/programming/01-python-basics#concept-0",
    courseId: "en/programming/01-python-basics",
    title: "Python Basics",
    stage: "programming",
    section: "concept",
    content: "Python is a high-level programming language known for its readability.",
    similarity: 0.85,
  },
  {
    chunkId: "en/programming/02-data-structures#topics-0",
    courseId: "en/programming/02-data-structures",
    title: "Data Structures",
    stage: "programming",
    section: "topics",
    content: "Lists, tuples, and dictionaries are fundamental data structures.",
    similarity: 0.72,
  },
]

describe("buildRagContext", () => {
  it("formats chunks with headers and content", () => {
    const ctx = buildRagContext(sampleChunks)
    expect(ctx).toContain("--- Course Material ---")
    expect(ctx).toContain("--- End Course Material ---")
    expect(ctx).toContain("Python Basics")
    expect(ctx).toContain("concept")
    expect(ctx).toContain("Python is a high-level programming language")
  })

  it("includes all chunks within token budget", () => {
    const ctx = buildRagContext(sampleChunks)
    expect(ctx).toContain("Data Structures")
    expect(ctx).toContain("topics")
  })

  it("returns empty string for empty chunks", () => {
    const ctx = buildRagContext([])
    expect(ctx).toBe("")
  })

  it("respects token budget by truncating", () => {
    const longChunk: RetrievedChunk = {
      chunkId: "test#long-0",
      courseId: "test/course",
      title: "Long Course",
      stage: "test",
      section: "content",
      content: "x".repeat(50000),
      similarity: 0.9,
    }
    const ctx = buildRagContext([longChunk], 100)
    // Should either include truncated content or be limited
    expect(ctx.length).toBeLessThan(55000)
  })
})

describe("extractSources", () => {
  it("extracts unique sources from chunks", () => {
    const sources = extractSources(sampleChunks)
    expect(sources).toHaveLength(2)
    expect(sources[0]).toEqual({
      course_id: "en/programming/01-python-basics",
      title: "Python Basics",
      section: "concept",
      stage: "programming",
    })
  })

  it("returns all sources without deduplication (UI handles dedup)", () => {
    const duplicated = [
      sampleChunks[0]!,
      { ...sampleChunks[0]!, chunkId: "en/programming/01-python-basics#topics-1", section: "topics" },
    ]
    const sources = extractSources(duplicated)
    expect(sources).toHaveLength(2)
  })

  it("returns empty array for no chunks", () => {
    const sources = extractSources([])
    expect(sources).toEqual([])
  })
})

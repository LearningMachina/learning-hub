import { describe, it, expect, vi } from "vitest"

const MOCK_CONTENT = [
  "# Python Basics",
  "",
  "## Concept",
  "",
  "Python is a high-level programming language.",
  "",
  "## Topics",
  "",
  "- Variables",
  "- Functions",
  "- Loops",
  "",
  "## Code",
  "",
  "```python",
  'print("Hello, World!")',
  "```",
  "",
  "## Action",
  "",
  "Try writing your first program.",
  "",
  "## Reflection",
  "",
  "What did you learn?",
].join("\n")

const { readFileSyncMock } = vi.hoisted(() => ({
  readFileSyncMock: vi.fn(() => ""),
}))

vi.mock("fs", () => ({
  readFileSync: readFileSyncMock,
  default: { readFileSync: readFileSyncMock },
}))

import { parseCourseFile } from "@/lib/rag/parser"

describe("parseCourseFile", () => {
  it("parses course metadata correctly", () => {
    readFileSyncMock.mockReturnValue(MOCK_CONTENT)
    const result = parseCourseFile(
      "/courses/en/programming/01-python-basics.md",
      "en",
      "programming",
    )
    expect(result.id).toBe("en/programming/01-python-basics")
    expect(result.language).toBe("en")
    expect(result.stage).toBe("programming")
    expect(result.slug).toBe("01-python-basics")
    expect(result.title).toBe("Python Basics")
    expect(result.sortOrder).toBe(1)
  })

  it("splits content into sections based on ## headings", () => {
    readFileSyncMock.mockReturnValue(MOCK_CONTENT)
    const result = parseCourseFile(
      "/courses/en/programming/01-python-basics.md",
      "en",
      "programming",
    )
    expect(result.sections.length).toBeGreaterThanOrEqual(4)
    const headings = result.sections.map((s) => s.heading)
    expect(headings).toContain("concept")
    expect(headings).toContain("topics")
    expect(headings).toContain("code")
    expect(headings).toContain("action")
  })

  it("normalizes section headings to lowercase kebab-case", () => {
    readFileSyncMock.mockReturnValue(MOCK_CONTENT)
    const result = parseCourseFile(
      "/courses/en/programming/01-python-basics.md",
      "en",
      "programming",
    )
    for (const section of result.sections) {
      expect(section.heading).toMatch(/^[a-z0-9-]+$/)
    }
  })

  it("includes intro text before first heading", () => {
    readFileSyncMock.mockReturnValue(MOCK_CONTENT)
    const result = parseCourseFile(
      "/courses/en/programming/01-python-basics.md",
      "en",
      "programming",
    )
    const intro = result.sections.find((s) => s.heading === "intro")
    expect(intro).toBeDefined()
    expect(intro!.content).toContain("Python Basics")
  })

  it("generates correct file path", () => {
    readFileSyncMock.mockReturnValue(MOCK_CONTENT)
    const result = parseCourseFile(
      "/courses/en/programming/01-python-basics.md",
      "en",
      "programming",
    )
    expect(result.filePath).toBe("en/programming/01-python-basics.md")
  })
})

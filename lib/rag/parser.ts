import { readFileSync } from "fs"

export interface ParsedSection {
  heading: string
  content: string
}

export interface ParsedCourse {
  id: string
  language: string
  stage: string
  slug: string
  title: string
  filePath: string
  content: string
  sections: ParsedSection[]
  sortOrder: number
}

/**
 * Extract sort order from filename like "01-python-basics.md" → 1.
 * "project.md" sorts last (99).
 */
function extractSortOrder(filename: string): number {
  const match = filename.match(/^(\d+)-/)
  if (match?.[1]) return parseInt(match[1], 10)
  if (filename === "project.md") return 99
  return 50
}

/**
 * Derive a slug from a filename: "01-python-basics.md" → "01-python-basics"
 */
function filenameToSlug(filename: string): string {
  return filename.replace(/\.md$/, "")
}

/**
 * Extract the H1 title from markdown content.
 * Falls back to a humanized version of the slug.
 */
function extractTitle(content: string, slug: string): string {
  const match = content.match(/^#\s+(.+)$/m)
  if (match?.[1]) return match[1].trim()
  return slug
    .replace(/^\d+-/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/**
 * Split markdown content into sections based on ## headings.
 * The text before the first ## is grouped under "intro".
 */
function splitSections(content: string): ParsedSection[] {
  const sections: ParsedSection[] = []
  const lines = content.split("\n")

  let currentHeading = "intro"
  let currentLines: string[] = []

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+)$/)
    if (headingMatch?.[1]) {
      // Save previous section
      const text = currentLines.join("\n").trim()
      if (text) {
        sections.push({ heading: normalizeHeading(currentHeading), content: text })
      }
      currentHeading = headingMatch[1].trim()
      currentLines = []
    } else {
      currentLines.push(line)
    }
  }

  // Save last section
  const text = currentLines.join("\n").trim()
  if (text) {
    sections.push({ heading: normalizeHeading(currentHeading), content: text })
  }

  return sections
}

/**
 * Normalize heading to a consistent key: "Code" → "code", "Action (Physical Feedback)" → "action"
 */
function normalizeHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/\s*\(.*\)/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/**
 * Parse a single course markdown file into a structured object.
 */
export function parseCourseFile(
  filePath: string,
  language: string,
  stage: string,
): ParsedCourse {
  const content = readFileSync(filePath, "utf-8")
  const filename = filePath.split("/").pop()!
  const slug = filenameToSlug(filename)
  const title = extractTitle(content, slug)
  const sections = splitSections(content)
  const sortOrder = extractSortOrder(filename)
  const id = `${language}/${stage}/${slug}`

  return {
    id,
    language,
    stage,
    slug,
    title,
    filePath: `${language}/${stage}/${filename}`,
    content,
    sections,
    sortOrder,
  }
}

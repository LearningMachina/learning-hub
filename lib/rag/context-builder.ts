import type { RetrievedChunk } from "./retriever"

const STAGE_LABELS: Record<string, string> = {
  "linux-and-the-machine": "Environment & First Control",
  "programming": "Programming as Behavior",
  "game-development": "Game Development",
  "robotics": "Robotics & the Physical World",
  "ai-and-machine-learning": "AI & Learning Systems",
  "autonomous-robot": "Autonomous Robot",
}

/**
 * Rough token estimate: ~4 chars per token for English text.
 */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

/**
 * Format retrieved chunks into a context string for the LLM.
 * Respects a maximum token budget to leave room for conversation history.
 */
export function buildRagContext(
  chunks: RetrievedChunk[],
  maxTokens = 1500,
): string {
  if (chunks.length === 0) return ""

  const parts: string[] = []
  let tokenCount = 0
  const headerFooterTokens = 20 // overhead for the delimiters

  for (const chunk of chunks) {
    const stageLabel = STAGE_LABELS[chunk.stage] ?? chunk.stage
    const header = `[${stageLabel} — ${chunk.title} — ${chunk.section}]`
    const block = `${header}\n${chunk.content}`
    const blockTokens = estimateTokens(block)

    if (tokenCount + blockTokens + headerFooterTokens > maxTokens) break
    parts.push(block)
    tokenCount += blockTokens
  }

  if (parts.length === 0) return ""

  return `--- Course Material ---\n${parts.join("\n\n")}\n--- End Course Material ---`
}

/**
 * Extract source metadata from chunks for the API response.
 */
export function extractSources(
  chunks: RetrievedChunk[],
): Array<{ course_id: string; title: string; section: string; stage: string }> {
  return chunks.map((c) => ({
    course_id: c.courseId,
    title: c.title,
    section: c.section,
    stage: c.stage,
  }))
}

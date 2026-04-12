import { getDb } from "@/lib/db"
import { courseChunks, courses } from "@/lib/db/schema"
import { embed } from "./embeddings"
import { env } from "@/lib/env"
import { cosineDistance, sql, eq, and, asc } from "drizzle-orm"

export interface RetrievedChunk {
  chunkId: string
  courseId: string
  title: string
  stage: string
  section: string
  content: string
  similarity: number
}

export interface RetrieveOptions {
  language?: string
  topK?: number
  minSimilarity?: number
}

/**
 * Retrieve the most relevant course chunks for a given query.
 * Uses cosine similarity against pgvector embeddings.
 */
export async function retrieveChunks(
  query: string,
  options?: RetrieveOptions,
): Promise<RetrievedChunk[]> {
  const topK = options?.topK ?? env.RAG_TOP_K
  const minSimilarity = options?.minSimilarity ?? env.RAG_MIN_SIMILARITY
  const language = options?.language ?? "en"

  const queryEmbedding = await embed(query)
  const db = getDb()

  const distance = cosineDistance(courseChunks.embedding, queryEmbedding)

  const results = await db
    .select({
      chunkId: courseChunks.id,
      courseId: courseChunks.courseId,
      title: courses.title,
      stage: courses.stage,
      section: courseChunks.section,
      content: courseChunks.content,
      distance: distance,
    })
    .from(courseChunks)
    .innerJoin(courses, eq(courseChunks.courseId, courses.id))
    .where(
      and(
        eq(courses.language, language),
        sql`${distance} < ${1 - minSimilarity}`,
      ),
    )
    .orderBy(asc(distance))
    .limit(topK)

  return results.map((r) => ({
    chunkId: r.chunkId,
    courseId: r.courseId,
    title: r.title,
    stage: r.stage,
    section: r.section,
    content: r.content,
    similarity: 1 - Number(r.distance),
  }))
}

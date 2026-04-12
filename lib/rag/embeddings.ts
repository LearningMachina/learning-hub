import { env } from "@/lib/env"

/**
 * Generate an embedding vector for a single text using Ollama's /api/embed endpoint.
 */
export async function embed(text: string): Promise<number[]> {
  const res = await fetch(`${env.OLLAMA_BASE_URL}/api/embed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: env.EMBEDDING_MODEL, input: text }),
    signal: AbortSignal.timeout(30000),
  })

  if (!res.ok) {
    throw new Error(`Ollama embed error: ${res.status} ${res.statusText}`)
  }

  const data = (await res.json()) as { embeddings?: number[][] }
  if (!data.embeddings?.[0]) {
    throw new Error("Ollama embed returned no embeddings")
  }
  return data.embeddings[0]
}

/**
 * Generate embeddings for multiple texts in a single API call.
 * Ollama's /api/embed supports an array of inputs.
 */
export async function embedBatch(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return []

  const res = await fetch(`${env.OLLAMA_BASE_URL}/api/embed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: env.EMBEDDING_MODEL, input: texts }),
    signal: AbortSignal.timeout(60000),
  })

  if (!res.ok) {
    throw new Error(`Ollama embed error: ${res.status} ${res.statusText}`)
  }

  const data = (await res.json()) as { embeddings?: number[][] }
  if (!data.embeddings || data.embeddings.length !== texts.length) {
    throw new Error(
      `Expected ${texts.length} embeddings, got ${data.embeddings?.length ?? 0}`,
    )
  }
  return data.embeddings
}

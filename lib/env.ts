import { z } from "zod"

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().default("postgresql://localhost/learninghub"),
  LLM_PROVIDER: z.enum(["ollama", "gemini"]).default("ollama"),
  OLLAMA_BASE_URL: z.string().url().default("http://localhost:11434"),
  OLLAMA_MODEL: z.string().default("llama3.2"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  LLM_TIMEOUT_MS: z.coerce.number().default(30000),
  EMBEDDING_MODEL: z.string().default("nomic-embed-text"),
  RAG_TOP_K: z.coerce.number().default(3),
  RAG_MIN_SIMILARITY: z.coerce.number().default(0.3),
  COURSES_PATH: z.string().default("../courses"),
})

export type Env = z.infer<typeof envSchema>

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env)
  if (!result.success) {
    const formatted = result.error.flatten().fieldErrors
    const message = Object.entries(formatted)
      .map(([key, errors]) => `  ${key}: ${errors?.join(", ")}`)
      .join("\n")
    throw new Error(`Invalid environment variables:\n${message}`)
  }
  return result.data
}

export const env = parseEnv()

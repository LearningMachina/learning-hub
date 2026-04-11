import { OllamaProvider } from "./ollama"
import { GeminiProvider } from "./gemini"
import type { LlmProvider } from "./provider"

export function createLlmProvider(): LlmProvider {
  const provider = process.env.LLM_PROVIDER ?? "ollama"

  switch (provider) {
    case "ollama":
      return new OllamaProvider(
        process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
        process.env.OLLAMA_MODEL ?? "llama3.2",
        Number(process.env.LLM_TIMEOUT_MS ?? 30000),
      )
    case "gemini":
      return new GeminiProvider(
        process.env.GEMINI_API_KEY ?? "",
        process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
        Number(process.env.LLM_TIMEOUT_MS ?? 30000),
      )
    default:
      throw new Error(`Unknown LLM_PROVIDER: ${provider}`)
  }
}

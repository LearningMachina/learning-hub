import type { Message, Model } from "@/types"
import type { LlmProvider } from "./provider"
import { SYSTEM_PROMPT } from "./system-prompt"

export class OllamaProvider implements LlmProvider {
  constructor(
    private baseUrl: string,
    private defaultModel: string,
    private timeoutMs: number = 30000,
  ) {}

  async ask(prompt: string, context: Message[], ragContext?: string): Promise<string> {
    const messages = this.formatMessages(context, prompt, ragContext)
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: this.defaultModel, messages, stream: false }),
      signal: AbortSignal.timeout(this.timeoutMs),
    })

    if (!res.ok) {
      throw new Error(`Ollama error: ${res.status} ${res.statusText}`)
    }

    const data = (await res.json()) as { message?: { content?: string } }
    return data.message?.content ?? ""
  }

  async *askStream(prompt: string, context: Message[], ragContext?: string): AsyncIterable<string> {
    const messages = this.formatMessages(context, prompt, ragContext)
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: this.defaultModel, messages, stream: true }),
      signal: AbortSignal.timeout(this.timeoutMs),
    })

    if (!res.ok) {
      throw new Error(`Ollama error: ${res.status} ${res.statusText}`)
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const lines = decoder.decode(value, { stream: true }).split("\n")
        for (const line of lines) {
          if (!line.trim()) continue
          const parsed = JSON.parse(line) as { message?: { content?: string }; done?: boolean }
          if (parsed.message?.content) {
            yield parsed.message.content
          }
        }
      }
    } finally {
      reader.releaseLock()
    }
  }

  async listModels(): Promise<Model[]> {
    const res = await fetch(`${this.baseUrl}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return []

    const data = (await res.json()) as { models?: Array<{ name: string }> }
    return (
      data.models?.map((m) => ({
        id: m.name,
        name: m.name,
        provider: "ollama",
      })) ?? []
    )
  }

  async healthCheck(): Promise<{ status: "connected" | "error"; message?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/api/version`, {
        signal: AbortSignal.timeout(5000),
      })
      if (res.ok) return { status: "connected" }
      return { status: "error", message: `HTTP ${res.status}` }
    } catch (err) {
      return { status: "error", message: (err as Error).message }
    }
  }

  private formatMessages(context: Message[], prompt: string, ragContext?: string) {
    let systemContent = SYSTEM_PROMPT
    if (ragContext) {
      systemContent += `\n\nThe following course material may help answer the student's question. Reference it when relevant, but don't force it if the question is unrelated.\n\n${ragContext}`
    }
    const msgs: Array<{ role: string; content: string }> = [
      { role: "system", content: systemContent },
    ]
    for (const m of context) {
      msgs.push({ role: m.role, content: m.content })
    }
    msgs.push({ role: "user", content: prompt })
    return msgs
  }
}

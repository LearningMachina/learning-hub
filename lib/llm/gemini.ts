import type { Message, Model } from "@/types"
import type { LlmProvider } from "./provider"
import { SYSTEM_PROMPT } from "./system-prompt"

export class GeminiProvider implements LlmProvider {
  private baseUrl = "https://generativelanguage.googleapis.com/v1beta"

  constructor(
    private apiKey: string,
    private defaultModel: string,
    private timeoutMs: number = 30000,
  ) {}

  async ask(prompt: string, context: Message[], ragContext?: string): Promise<string> {
    const contents = this.formatContents(context, prompt)
    const systemText = this.buildSystemPrompt(ragContext)
    const url = `${this.baseUrl}/models/${this.defaultModel}:generateContent?key=${this.apiKey}`

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: systemText }] },
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    })

    if (!res.ok) {
      throw new Error(`Gemini error: ${res.status} ${res.statusText}`)
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ""
  }

  async *askStream(prompt: string, context: Message[], ragContext?: string): AsyncIterable<string> {
    const contents = this.formatContents(context, prompt)
    const systemText = this.buildSystemPrompt(ragContext)
    const url = `${this.baseUrl}/models/${this.defaultModel}:streamGenerateContent?alt=sse&key=${this.apiKey}`

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: systemText }] },
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    })

    if (!res.ok) {
      throw new Error(`Gemini error: ${res.status} ${res.statusText}`)
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const lines = decoder.decode(value, { stream: true }).split("\n")
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue
          const json = line.slice(6)
          if (json === "[DONE]") return
          const parsed = JSON.parse(json) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
          }
          const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text
          if (text) yield text
        }
      }
    } finally {
      reader.releaseLock()
    }
  }

  async listModels(): Promise<Model[]> {
    // Gemini available models are well-known; return static list
    return [
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "gemini" },
      { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "gemini" },
    ]
  }

  async healthCheck(): Promise<{ status: "connected" | "error"; message?: string }> {
    try {
      const url = `${this.baseUrl}/models?key=${this.apiKey}`
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
      if (res.ok) return { status: "connected" }
      return { status: "error", message: `HTTP ${res.status}` }
    } catch (err) {
      return { status: "error", message: (err as Error).message }
    }
  }

  private formatContents(context: Message[], prompt: string) {
    const contents = context.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }))
    contents.push({ role: "user", parts: [{ text: prompt }] })
    return contents
  }

  private buildSystemPrompt(ragContext?: string): string {
    if (!ragContext) return SYSTEM_PROMPT
    return `${SYSTEM_PROMPT}\n\nThe following course material may help answer the student's question. Reference it when relevant, but don't force it if the question is unrelated.\n\n${ragContext}`
  }
}

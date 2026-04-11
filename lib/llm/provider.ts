import type { Message, Model } from "@/types"

export interface LlmProvider {
  ask(prompt: string, context: Message[]): Promise<string>
  askStream(prompt: string, context: Message[]): AsyncIterable<string>
  listModels(): Promise<Model[]>
  healthCheck(): Promise<{ status: "connected" | "error"; message?: string }>
}

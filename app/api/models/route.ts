import { NextResponse } from "next/server"
import { createLlmProvider } from "@/lib/llm"

export async function GET() {
  try {
    const provider = createLlmProvider()
    const models = await provider.listModels()
    const defaultModel = process.env.DEFAULT_MODEL ?? "llama3"

    return NextResponse.json({
      models,
      default_model: defaultModel,
    })
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 502 },
    )
  }
}

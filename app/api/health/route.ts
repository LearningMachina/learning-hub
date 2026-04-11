import { NextResponse } from "next/server"
import { createLlmProvider } from "@/lib/llm"
import { getDb } from "@/lib/db"
import { sql } from "drizzle-orm"

export async function GET() {
  const version = "0.1.0"
  let llmStatus: { status: string; message?: string }
  let dbStatus: { status: string; message?: string }

  try {
    const provider = createLlmProvider()
    llmStatus = await provider.healthCheck()
  } catch (err) {
    llmStatus = { status: "error", message: (err as Error).message }
  }

  try {
    const db = getDb()
    await db.execute(sql`SELECT 1`)
    dbStatus = { status: "connected" }
  } catch (err) {
    dbStatus = { status: "error", message: (err as Error).message }
  }

  const overall =
    llmStatus.status === "connected" && dbStatus.status === "connected"
      ? "healthy"
      : "degraded"

  return NextResponse.json({
    status: overall,
    version,
    llm: llmStatus,
    db: dbStatus,
  })
}

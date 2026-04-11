import { NextRequest, NextResponse } from "next/server"
import { listConversations } from "@/lib/db/queries"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 20), 1), 100)
  const offset = Math.max(Number(searchParams.get("offset") ?? 0), 0)

  try {
    const result = await listConversations(limit, offset)
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to list conversations", details: (err as Error).message },
      { status: 500 },
    )
  }
}

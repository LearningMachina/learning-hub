import { NextRequest, NextResponse } from "next/server"
import { getConversation, deleteConversation } from "@/lib/db/queries"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  try {
    const conversation = await getConversation(id)
    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      )
    }
    return NextResponse.json(conversation)
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to get conversation", details: (err as Error).message },
      { status: 500 },
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  try {
    const deleted = await deleteConversation(id)
    if (!deleted) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      )
    }
    return new Response(null, { status: 204 })
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to delete conversation", details: (err as Error).message },
      { status: 500 },
    )
  }
}

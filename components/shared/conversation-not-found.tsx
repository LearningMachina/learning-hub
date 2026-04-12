"use client"

import { useRouter } from "next/navigation"
import { MessageSquareOff, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function ConversationNotFound() {
  const router = useRouter()

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold tracking-tight">Learning Hub</h1>
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4" role="alert">
        <MessageSquareOff className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-xl font-semibold">Conversation not found</h2>
        <p className="max-w-md text-center text-muted-foreground">
          This conversation doesn't exist or may have been deleted.
        </p>
        <Button onClick={() => router.push("/c/new")} className="mt-2">
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          Start a new chat
        </Button>
      </div>
    </div>
  )
}

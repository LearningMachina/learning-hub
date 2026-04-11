"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2, MessageSquare } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { formatRelativeDate } from "@/lib/utils"

interface ConversationCardProps {
  id: string
  title: string | null
  messageCount: number
  updatedAt: string
  onDelete: (id: string) => void
}

export function ConversationCard({
  id,
  title,
  messageCount,
  updatedAt,
  onDelete,
}: ConversationCardProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" })
      if (res.ok || res.status === 204) {
        onDelete(id)
      }
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card
      className="cursor-pointer hover:bg-accent/50 transition-colors focus-within:ring-2 focus-within:ring-ring"
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/c/${id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          router.push(`/c/${id}`)
        }
      }}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium truncate">
          {title ?? "Untitled Conversation"}
        </CardTitle>
        <AlertDialog>
          <AlertDialogTrigger
            className="inline-flex items-center justify-center h-8 w-8 shrink-0 rounded-md hover:bg-accent hover:text-accent-foreground"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
            aria-label="Delete conversation"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </AlertDialogTrigger>
          <AlertDialogContent onClick={(e: React.MouseEvent) => e.stopPropagation()}>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this conversation and all its messages.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? "Deleting…" : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardHeader>
      <CardContent className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MessageSquare className="h-3 w-3" aria-hidden="true" />
          {messageCount} messages
        </span>
        <span>{formatRelativeDate(new Date(updatedAt))}</span>
      </CardContent>
    </Card>
  )
}

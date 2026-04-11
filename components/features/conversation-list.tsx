"use client"

import { useState, useEffect, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ConversationCard } from "./conversation-card"
import { Search } from "lucide-react"

interface ConversationItem {
  id: string
  title: string | null
  message_count: number
  updated_at: string
}

export function ConversationList() {
  const [conversations, setConversations] = useState<ConversationItem[]>([])
  const [search, setSearch] = useState("")
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const limit = 20

  const fetchConversations = useCallback(async (offset = 0, append = false) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/conversations?limit=${limit}&offset=${offset}`)
      if (!res.ok) return
      const data = (await res.json()) as {
        conversations: ConversationItem[]
        total: number
      }
      setConversations((prev) =>
        append ? [...prev, ...data.conversations] : data.conversations,
      )
      setTotal(data.total)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  function handleDelete(id: string) {
    setConversations((prev) => prev.filter((c) => c.id !== id))
    setTotal((prev) => prev - 1)
  }

  const filtered = search
    ? conversations.filter((c) =>
        (c.title ?? "").toLowerCase().includes(search.toLowerCase()),
      )
    : conversations

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <Input
          placeholder="Search conversations…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          aria-label="Search conversations"
        />
      </div>

      {filtered.length === 0 && !loading ? (
        <p className="text-center text-sm text-muted-foreground py-8">
          {search ? "No conversations match your search." : "No conversations yet."}
        </p>
      ) : (
        <div className="grid gap-2">
          {filtered.map((conv) => (
            <ConversationCard
              key={conv.id}
              id={conv.id}
              title={conv.title}
              messageCount={conv.message_count}
              updatedAt={conv.updated_at}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {conversations.length < total && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => fetchConversations(conversations.length, true)}
            disabled={loading}
          >
            {loading ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}
    </div>
  )
}

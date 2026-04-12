"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Plus, History, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useRealtimeEvents } from "@/hooks/use-realtime-events"

interface SidebarConversation {
  id: string
  title: string | null
}

export function AppSidebar() {
  const router = useRouter()
  const [conversations, setConversations] = useState<SidebarConversation[]>([])

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations?limit=20")
      if (!res.ok) return
      const data = (await res.json()) as {
        conversations: SidebarConversation[]
      }
      setConversations(data.conversations)
    } catch {
      // Silently fail — sidebar is non-critical
    }
  }, [])

  useEffect(() => {
    fetchConversations()

    // Re-fetch when a new conversation is created from this tab
    function handleRefresh() {
      fetchConversations()
    }
    window.addEventListener("conversation-created", handleRefresh)
    return () => window.removeEventListener("conversation-created", handleRefresh)
  }, [fetchConversations])

  // Re-fetch when events arrive from other clients (voice app)
  useRealtimeEvents({
    onConversationCreated: () => {
      fetchConversations()
    },
  })

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Button
          className="w-full justify-start gap-2"
          onClick={() => router.push("/c/new")}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Chat
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Recent</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversations.map((conv) => (
                <SidebarMenuItem key={conv.id}>
                  <SidebarMenuButton
                    onClick={() => router.push(`/c/${conv.id}`)}
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span className="truncate">
                      {conv.title ?? "Untitled"}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2"
          onClick={() => router.push("/history")}
        >
          <History className="h-4 w-4" aria-hidden="true" />
          History
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}

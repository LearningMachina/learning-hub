"use client"

import { useEffect, useState } from "react"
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

interface SidebarConversation {
  id: string
  title: string | null
}

export function AppSidebar() {
  const router = useRouter()
  const [conversations, setConversations] = useState<SidebarConversation[]>([])

  useEffect(() => {
    async function fetchConversations() {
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
    }
    fetchConversations()

    // Re-fetch when a new conversation is created elsewhere
    function handleRefresh() {
      fetchConversations()
    }
    window.addEventListener("conversation-created", handleRefresh)
    return () => window.removeEventListener("conversation-created", handleRefresh)
  }, [])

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

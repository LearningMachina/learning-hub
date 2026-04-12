"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { ProviderBadge } from "@/components/shared/provider-badge"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AppHeaderProps {
  subtitle?: string
  onToggleCourses?: () => void
}

export function AppHeader({ subtitle, onToggleCourses }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b px-4 py-2">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold tracking-tight">
          Learning Hub
          {subtitle && (
            <span className="font-normal text-muted-foreground">
              {" "}— {subtitle}
            </span>
          )}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <ProviderBadge />
        {onToggleCourses && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCourses}
            aria-label="Toggle course material"
            title="Course Material"
          >
            <BookOpen className="h-4 w-4" />
          </Button>
        )}
        <ThemeToggle />
      </div>
    </header>
  )
}

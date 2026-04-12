"use client"

import { cn } from "@/lib/utils"
import { ConversationList } from "@/components/features/conversation-list"
import { AppHeader } from "@/components/shared/app-header"
import { CoursePanel, useCoursePanel } from "@/components/features/courses"

export default function HistoryPage() {
  const { isOpen, toggle: toggleCourses } = useCoursePanel()

  return (
    <div className="flex flex-col h-full">
      <AppHeader subtitle="Conversation History" onToggleCourses={toggleCourses} />
      <div className="flex flex-1 min-h-0">
        <div className={cn(
          "flex-1 overflow-auto p-6",
          isOpen ? "w-1/2" : "w-full",
        )}>
          <div className="max-w-3xl mx-auto w-full">
            <ConversationList />
          </div>
        </div>
        {isOpen && (
          <div className="w-1/2 h-full min-h-0">
            <CoursePanel />
          </div>
        )}
      </div>
    </div>
  )
}

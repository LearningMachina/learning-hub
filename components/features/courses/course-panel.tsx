"use client"

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CourseTree } from "./course-tree"
import { CourseContent } from "./course-content"
import { useCoursePanel } from "./course-panel-context"

interface CoursePanelProps {
  onAskAbout?: (question: string) => void
}

export function CoursePanel({ onAskAbout }: CoursePanelProps) {
  const { isOpen, close, selectedCourseId, selectedSection, selectCourse } =
    useCoursePanel()

  if (!isOpen) return null

  return (
    <div className="flex h-full flex-col border-l bg-background">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <div>
          <h2 className="text-sm font-semibold">Course Material</h2>
          <p className="text-xs text-muted-foreground">Browse the LearningMachina courses</p>
        </div>
        <Button variant="ghost" size="icon" onClick={close} className="h-7 w-7">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </Button>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        {selectedCourseId ? (
          <CourseContent
            courseId={selectedCourseId}
            scrollToSection={selectedSection}
            onBack={() => selectCourse("")}
            onAskAbout={onAskAbout}
          />
        ) : (
          <CourseTree
            selectedCourseId={selectedCourseId}
            onSelectCourse={(id) => selectCourse(id)}
          />
        )}
      </div>
    </div>
  )
}

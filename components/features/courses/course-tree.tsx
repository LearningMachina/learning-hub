"use client"

import { useEffect, useState } from "react"
import { ChevronRight, ChevronDown, FileText, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface CourseItem {
  id: string
  title: string
  slug: string
}

interface Stage {
  id: string
  title: string
  courses: CourseItem[]
}

interface CourseTreeProps {
  selectedCourseId: string | null
  onSelectCourse: (courseId: string) => void
}

export function CourseTree({ selectedCourseId, onSelectCourse }: CourseTreeProps) {
  const [stages, setStages] = useState<Stage[]>([])
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch("/api/courses?language=en")
        if (!res.ok) throw new Error("Failed to load courses")
        const data = (await res.json()) as { stages: Stage[] }
        setStages(data.stages)
        // Auto-expand the stage containing the selected course
        if (selectedCourseId) {
          for (const stage of data.stages) {
            if (stage.courses.some((c) => c.id === selectedCourseId)) {
              setExpanded((prev) => new Set([...prev, stage.id]))
              break
            }
          }
        }
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [selectedCourseId])

  function toggleStage(stageId: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(stageId)) next.delete(stageId)
      else next.add(stageId)
      return next
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return <p className="p-4 text-sm text-destructive">{error}</p>
  }

  return (
    <div className="h-full overflow-y-auto">
      <nav className="p-2" aria-label="Course navigation">
        {stages.map((stage) => (
          <div key={stage.id} className="mb-1">
            <button
              onClick={() => toggleStage(stage.id)}
              className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
              aria-expanded={expanded.has(stage.id)}
            >
              {expanded.has(stage.id) ? (
                <ChevronDown className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0" />
              )}
              <span className="truncate">{stage.title}</span>
            </button>
            {expanded.has(stage.id) && (
              <div className="ml-4 border-l border-border pl-2">
                {stage.courses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => onSelectCourse(course.id)}
                    className={cn(
                      "flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-sm transition-colors",
                      course.id === selectedCourseId
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{course.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}

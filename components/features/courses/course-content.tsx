"use client"

import { useEffect, useState, useRef } from "react"
import ReactMarkdown from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import { Loader2, ArrowLeft, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CourseData {
  id: string
  title: string
  stage: string
  language: string
  content: string
  sections: string[]
}

interface CourseContentProps {
  courseId: string
  scrollToSection?: string | null
  onBack: () => void
  onAskAbout?: (question: string) => void
}

export function CourseContent({ courseId, scrollToSection, onBack, onAskAbout }: CourseContentProps) {
  const [course, setCourse] = useState<CourseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function fetchCourse() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/courses/${courseId}`)
        if (!res.ok) throw new Error("Failed to load course")
        const data = (await res.json()) as CourseData
        setCourse(data)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [courseId])

  // Scroll to section after content loads
  useEffect(() => {
    if (!scrollToSection || !contentRef.current) return
    const heading = contentRef.current.querySelector(
      `[data-section="${scrollToSection}"]`,
    )
    heading?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [scrollToSection, course])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !course) {
    return <p className="p-4 text-sm text-destructive">{error ?? "Course not found"}</p>
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <Button variant="ghost" size="icon" onClick={onBack} className="h-7 w-7">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">{course.title}</h2>
          <p className="truncate text-xs text-muted-foreground">{course.stage}</p>
        </div>
        {onAskAbout && (
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5 text-xs"
            onClick={() =>
              onAskAbout(`I'm reading the "${course.title}" lesson. Can you explain the key concepts?`)
            }
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Ask about this
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        <div ref={contentRef} className="prose prose-sm dark:prose-invert max-w-none p-4">
          <ReactMarkdown
            rehypePlugins={[rehypeHighlight]}
            components={{
              h2({ children, ...props }) {
                const text = String(children)
                const sectionKey = text
                  .toLowerCase()
                  .replace(/\s*\(.*\)/, "")
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "")
                return (
                  <h2 {...props} data-section={sectionKey} id={sectionKey}>
                    {children}
                  </h2>
                )
              },
            }}
          >
            {course.content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  )
}

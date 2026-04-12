"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

interface CoursePanelState {
  isOpen: boolean
  selectedCourseId: string | null
  selectedSection: string | null
  open: () => void
  close: () => void
  toggle: () => void
  selectCourse: (courseId: string, section?: string) => void
}

const CoursePanelContext = createContext<CoursePanelState | null>(null)

export function CoursePanelProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const [selectedSection, setSelectedSection] = useState<string | null>(null)

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((prev) => !prev), [])

  const selectCourse = useCallback((courseId: string, section?: string) => {
    if (!courseId) {
      setSelectedCourseId(null)
      setSelectedSection(null)
      return
    }
    setSelectedCourseId(courseId)
    setSelectedSection(section ?? null)
    setIsOpen(true)
  }, [])

  return (
    <CoursePanelContext.Provider
      value={{ isOpen, selectedCourseId, selectedSection, open, close, toggle, selectCourse }}
    >
      {children}
    </CoursePanelContext.Provider>
  )
}

export function useCoursePanel() {
  const ctx = useContext(CoursePanelContext)
  if (!ctx) throw new Error("useCoursePanel must be used within CoursePanelProvider")
  return ctx
}

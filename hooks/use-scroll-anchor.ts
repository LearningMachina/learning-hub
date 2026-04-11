"use client"

import { useRef, useCallback, useEffect } from "react"

export function useScrollAnchor() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const isUserScrolledUp = useRef(false)

  const scrollToBottom = useCallback(() => {
    if (!isUserScrolledUp.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    function handleScroll() {
      if (!el) return
      const threshold = 100
      const isAtBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < threshold
      isUserScrolledUp.current = !isAtBottom
    }

    el.addEventListener("scroll", handleScroll, { passive: true })
    return () => el.removeEventListener("scroll", handleScroll)
  }, [])

  return { scrollRef, scrollToBottom }
}

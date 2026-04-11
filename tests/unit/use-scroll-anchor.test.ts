import { describe, it, expect } from "vitest"
import { renderHook } from "@testing-library/react"
import { useScrollAnchor } from "@/hooks/use-scroll-anchor"

describe("useScrollAnchor", () => {
  it("returns scrollRef and scrollToBottom", () => {
    const { result } = renderHook(() => useScrollAnchor())
    expect(result.current.scrollRef).toBeDefined()
    expect(typeof result.current.scrollToBottom).toBe("function")
  })

  it("scrollToBottom scrolls container to bottom", () => {
    const { result } = renderHook(() => useScrollAnchor())
    // Create a mock element
    const el = document.createElement("div")
    Object.defineProperty(el, "scrollHeight", { value: 1000, writable: true })
    Object.defineProperty(el, "scrollTop", { value: 0, writable: true })
    Object.defineProperty(el, "clientHeight", { value: 500, writable: true })

    // Assign to ref
    ;(result.current.scrollRef as { current: HTMLDivElement | null }).current = el

    result.current.scrollToBottom()
    expect(el.scrollTop).toBe(1000)
  })
})

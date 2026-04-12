import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook } from "@testing-library/react"
import { useRealtimeEvents } from "@/hooks/use-realtime-events"

// Mock EventSource
class MockEventSource {
  static instances: MockEventSource[] = []
  listeners: Record<string, ((e: MessageEvent) => void)[]> = {}
  onerror: (() => void) | null = null
  readyState = 0

  constructor(public url: string) {
    MockEventSource.instances.push(this)
    this.readyState = 1 // OPEN
  }

  addEventListener(type: string, fn: (e: MessageEvent) => void) {
    if (!this.listeners[type]) this.listeners[type] = []
    this.listeners[type].push(fn)
  }

  close() {
    this.readyState = 2
  }

  // Helper for tests
  _emit(type: string, data: string) {
    const event = new MessageEvent(type, { data })
    this.listeners[type]?.forEach((fn) => fn(event))
  }
}

beforeEach(() => {
  MockEventSource.instances = []
  vi.stubGlobal("EventSource", MockEventSource)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("useRealtimeEvents", () => {
  it("connects to /api/events on mount", () => {
    renderHook(() => useRealtimeEvents())
    expect(MockEventSource.instances).toHaveLength(1)
    expect(MockEventSource.instances[0]!.url).toBe("/api/events")
  })

  it("calls onConversationCreated when a conversation:created event arrives", () => {
    const onCreated = vi.fn()
    renderHook(() =>
      useRealtimeEvents({ onConversationCreated: onCreated }),
    )

    const es = MockEventSource.instances[0]!
    es._emit(
      "conversation:created",
      JSON.stringify({
        type: "conversation:created",
        conversationId: "conv-1",
      }),
    )

    expect(onCreated).toHaveBeenCalledWith("conv-1")
  })

  it("calls onMessageReceived when a conversation:updated event arrives with a message", () => {
    const onMessage = vi.fn()
    renderHook(() =>
      useRealtimeEvents({ onMessageReceived: onMessage }),
    )

    const es = MockEventSource.instances[0]!
    es._emit(
      "conversation:updated",
      JSON.stringify({
        type: "conversation:updated",
        conversationId: "conv-2",
        message: { id: "m1", role: "user", content: "hello" },
      }),
    )

    expect(onMessage).toHaveBeenCalledWith("conv-2", {
      id: "m1",
      role: "user",
      content: "hello",
    })
  })

  it("closes EventSource on unmount", () => {
    const { unmount } = renderHook(() => useRealtimeEvents())
    const es = MockEventSource.instances[0]!
    expect(es.readyState).toBe(1)
    unmount()
    expect(es.readyState).toBe(2)
  })
})

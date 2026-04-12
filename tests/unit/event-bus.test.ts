import { describe, it, expect, vi, beforeEach } from "vitest"

// Reset the globalThis key before each test so we get a fresh EventBus
const GLOBAL_KEY = "__learning_hub_event_bus__"

beforeEach(() => {
  delete (globalThis as Record<string, unknown>)[GLOBAL_KEY]
})

describe("EventBus", () => {
  it("delivers events to subscribers", async () => {
    const { eventBus } = await import("@/lib/events")
    const handler = vi.fn()
    eventBus.subscribe(handler)

    eventBus.emit({
      type: "conversation:created",
      conversationId: "abc-123",
    })

    expect(handler).toHaveBeenCalledWith({
      type: "conversation:created",
      conversationId: "abc-123",
    })
  })

  it("supports multiple subscribers", async () => {
    const { eventBus } = await import("@/lib/events")
    const h1 = vi.fn()
    const h2 = vi.fn()
    eventBus.subscribe(h1)
    eventBus.subscribe(h2)

    eventBus.emit({
      type: "conversation:updated",
      conversationId: "x",
      message: { id: "m1", role: "assistant", content: "hi" },
    })

    expect(h1).toHaveBeenCalledTimes(1)
    expect(h2).toHaveBeenCalledTimes(1)
  })

  it("unsubscribes correctly", async () => {
    const { eventBus } = await import("@/lib/events")
    const handler = vi.fn()
    const unsub = eventBus.subscribe(handler)
    unsub()

    eventBus.emit({
      type: "conversation:created",
      conversationId: "x",
    })

    expect(handler).not.toHaveBeenCalled()
  })

  it("returns the same singleton across imports", async () => {
    const mod1 = await import("@/lib/events")
    const mod2 = await import("@/lib/events")
    expect(mod1.eventBus).toBe(mod2.eventBus)
  })
})

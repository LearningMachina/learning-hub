import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/c/new",
}))

const { useChatStream } = await import("@/hooks/use-chat-stream")

describe("useChatStream", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("starts with empty state", () => {
    const { result } = renderHook(() => useChatStream())
    expect(result.current.messages).toEqual([])
    expect(result.current.isStreaming).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it("adds user + assistant messages on send", async () => {
    // Mock fetch to return an empty stream
    const mockReader = {
      read: vi.fn().mockResolvedValueOnce({ done: true, value: undefined }),
    }
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      body: { getReader: () => mockReader },
    } as unknown as Response)

    const { result } = renderHook(() => useChatStream())

    act(() => {
      result.current.sendMessage("Hello")
    })

    // Should have 2 messages immediately (user + assistant placeholder)
    expect(result.current.messages).toHaveLength(2)
    expect(result.current.messages[0]!.role).toBe("user")
    expect(result.current.messages[0]!.content).toBe("Hello")
    expect(result.current.messages[1]!.role).toBe("assistant")
  })

  it("sets error on fetch failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: "Server error" }),
    } as unknown as Response)

    const { result } = renderHook(() => useChatStream())

    act(() => {
      result.current.sendMessage("Hello")
    })

    // Wait for the async operation
    await vi.waitFor(() => {
      expect(result.current.error).toBe("Server error")
    })
    expect(result.current.isStreaming).toBe(false)
  })

  it("calls onConversationCreated when stream returns conversation_id", async () => {
    const onCreated = vi.fn()
    const chunk = `event: chunk\ndata: ${JSON.stringify({ text: "Hi" })}\n\nevent: chunk\ndata: ${JSON.stringify({ conversation_id: "c1", message_id: "m1", full_text: "Hi" })}\n\n`
    const encoder = new TextEncoder()

    const mockReader = {
      read: vi
        .fn()
        .mockResolvedValueOnce({ done: false, value: encoder.encode(chunk) })
        .mockResolvedValueOnce({ done: true, value: undefined }),
    }

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      body: { getReader: () => mockReader },
    } as unknown as Response)

    const { result } = renderHook(() =>
      useChatStream({ onConversationCreated: onCreated }),
    )

    act(() => {
      result.current.sendMessage("Hello")
    })

    await vi.waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith("c1")
    })
  })

  it("stopStreaming sets isStreaming to false", () => {
    // Never-resolving fetch
    vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}))

    const { result } = renderHook(() => useChatStream())

    act(() => {
      result.current.sendMessage("Hello")
    })

    expect(result.current.isStreaming).toBe(true)

    act(() => {
      result.current.stopStreaming()
    })

    expect(result.current.isStreaming).toBe(false)
  })
})

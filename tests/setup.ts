import "@testing-library/jest-dom/vitest"
import "./__mocks__/next-font"

// jsdom doesn't implement matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
})

// jsdom doesn't implement EventSource
if (typeof globalThis.EventSource === "undefined") {
  class MockEventSource {
    static readonly CONNECTING = 0
    static readonly OPEN = 1
    static readonly CLOSED = 2

    readyState = 0
    onopen: (() => void) | null = null
    onmessage: ((e: MessageEvent) => void) | null = null
    onerror: (() => void) | null = null
    private listeners: Record<string, ((e: MessageEvent) => void)[]> = {}

    constructor(public url: string) {
      this.readyState = 1
    }
    addEventListener(type: string, fn: (e: MessageEvent) => void) {
      if (!this.listeners[type]) this.listeners[type] = []
      this.listeners[type].push(fn)
    }
    removeEventListener(type: string, fn: (e: MessageEvent) => void) {
      this.listeners[type] = this.listeners[type]?.filter((f) => f !== fn) ?? []
    }
    close() {
      this.readyState = 2
    }
    dispatchEvent() {
      return false
    }
  }
  globalThis.EventSource = MockEventSource as unknown as typeof EventSource
}

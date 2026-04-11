import { describe, it, expect } from "vitest"
import { formatRelativeDate, cn } from "@/lib/utils"

describe("cn", () => {
  it("merges classes", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1")
  })

  it("deduplicates conflicting tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4")
  })
})

describe("formatRelativeDate", () => {
  const now = new Date("2026-04-11T18:00:00.000Z")

  it('returns "just now" for < 1 minute', () => {
    const date = new Date("2026-04-11T17:59:30.000Z")
    expect(formatRelativeDate(date, now)).toBe("just now")
  })

  it("returns minutes ago", () => {
    const date = new Date("2026-04-11T17:55:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("5 minutes ago")
  })

  it("returns singular minute", () => {
    const date = new Date("2026-04-11T17:59:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("1 minute ago")
  })

  it("returns hours ago", () => {
    const date = new Date("2026-04-11T15:00:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("3 hours ago")
  })

  it("returns singular hour", () => {
    const date = new Date("2026-04-11T17:00:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("1 hour ago")
  })

  it("returns days ago", () => {
    const date = new Date("2026-04-09T18:00:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("2 days ago")
  })

  it("returns formatted date for > 7 days", () => {
    const date = new Date("2026-03-01T12:00:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("Mar 1, 2026")
  })

  it("accepts string dates", () => {
    expect(formatRelativeDate("2026-04-11T17:55:00.000Z", now)).toBe("5 minutes ago")
  })

  it('returns "just now" for future dates', () => {
    const date = new Date("2026-04-11T19:00:00.000Z")
    expect(formatRelativeDate(date, now)).toBe("just now")
  })
})

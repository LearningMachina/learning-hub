import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/c/new",
  redirect: vi.fn(),
}))

const { redirect } = await import("next/navigation")

describe("Home page", () => {
  it("redirects to /c/new", async () => {
    const { default: Home } = await import("@/app/page")
    try {
      Home()
    } catch {
      // redirect throws in vitest
    }
    expect(redirect).toHaveBeenCalledWith("/c/new")
  })
})

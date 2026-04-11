import { describe, it, expect, vi } from "vitest"
import { render } from "@testing-library/react"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/c/new",
}))

// Must import after mock is set up
const { default: RootLayout } = await import("@/app/layout")

describe("RootLayout", () => {
  it("renders children", () => {
    const { getByText } = render(
      <RootLayout>
        <p>Hello</p>
      </RootLayout>,
    )
    expect(getByText("Hello")).toBeInTheDocument()
  })
})

import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ThemeToggle } from "@/components/shared/theme-toggle"

vi.mock("next-themes", () => ({
  useTheme: vi.fn().mockReturnValue({ theme: "light", setTheme: vi.fn() }),
}))

describe("ThemeToggle", () => {
  it("renders a toggle button", () => {
    render(<ThemeToggle />)
    expect(
      screen.getByRole("button", { name: /switch to dark mode/i }),
    ).toBeInTheDocument()
  })

  it("calls setTheme on click", async () => {
    const { useTheme } = await import("next-themes")
    const mockSetTheme = vi.fn()
    vi.mocked(useTheme).mockReturnValue({
      theme: "light",
      setTheme: mockSetTheme,
      resolvedTheme: "light",
      themes: ["light", "dark"],
      systemTheme: "light",
      forcedTheme: undefined,
    })

    render(<ThemeToggle />)
    await userEvent.click(screen.getByRole("button"))

    expect(mockSetTheme).toHaveBeenCalledWith("dark")
  })
})

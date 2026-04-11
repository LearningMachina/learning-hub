import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { EmptyState } from "@/components/shared/empty-state"

describe("EmptyState", () => {
  it("renders heading", () => {
    render(<EmptyState />)

    expect(
      screen.getByRole("heading", { name: /ask me anything/i }),
    ).toBeInTheDocument()
  })

  it("renders description text", () => {
    render(<EmptyState />)

    expect(screen.getByText(/help you learn/i)).toBeInTheDocument()
  })
})

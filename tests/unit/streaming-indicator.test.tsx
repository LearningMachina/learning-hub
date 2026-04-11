import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { StreamingIndicator } from "@/components/shared/streaming-indicator"

describe("StreamingIndicator", () => {
  it("renders with status role", () => {
    render(<StreamingIndicator />)

    expect(screen.getByRole("status")).toBeInTheDocument()
  })

  it("has accessible label", () => {
    render(<StreamingIndicator />)

    expect(screen.getByText(/generating response/i)).toBeInTheDocument()
  })
})

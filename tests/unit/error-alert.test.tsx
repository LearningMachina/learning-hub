import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ErrorAlert } from "@/components/shared/error-alert"

describe("ErrorAlert", () => {
  it("renders error message with role='alert'", () => {
    render(<ErrorAlert message="Something went wrong" />)

    expect(screen.getByRole("alert")).toBeInTheDocument()
    expect(screen.getByText("Something went wrong")).toBeInTheDocument()
  })

  it("calls onRetry when retry button clicked", async () => {
    const onRetry = vi.fn()
    render(<ErrorAlert message="Error" onRetry={onRetry} />)

    await userEvent.click(screen.getByRole("button", { name: /retry/i }))

    expect(onRetry).toHaveBeenCalledOnce()
  })

  it("hides retry button when no onRetry prop", () => {
    render(<ErrorAlert message="Error" />)

    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})

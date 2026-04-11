import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ChatComposer } from "@/components/shared/chat-composer"

describe("ChatComposer", () => {
  it("renders textarea and send button", () => {
    render(<ChatComposer onSend={vi.fn()} />)

    expect(screen.getByRole("textbox", { name: /message input/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /send/i })).toBeInTheDocument()
  })

  it("send button is disabled when input is empty", () => {
    render(<ChatComposer onSend={vi.fn()} />)

    expect(screen.getByRole("button", { name: /send/i })).toBeDisabled()
  })

  it("calls onSend with trimmed text on Enter", async () => {
    const onSend = vi.fn()
    render(<ChatComposer onSend={onSend} />)

    const textarea = screen.getByRole("textbox")
    await userEvent.type(textarea, "Hello world{enter}")

    expect(onSend).toHaveBeenCalledWith("Hello world")
  })

  it("does not submit on Shift+Enter", async () => {
    const onSend = vi.fn()
    render(<ChatComposer onSend={onSend} />)

    const textarea = screen.getByRole("textbox")
    await userEvent.type(textarea, "line 1{shift>}{enter}{/shift}line 2")

    expect(onSend).not.toHaveBeenCalled()
  })

  it("shows stop button during streaming", () => {
    render(<ChatComposer onSend={vi.fn()} onStop={vi.fn()} isStreaming />)

    expect(screen.getByRole("button", { name: /stop/i })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /send/i })).not.toBeInTheDocument()
  })

  it("calls onStop when stop button clicked", async () => {
    const onStop = vi.fn()
    render(<ChatComposer onSend={vi.fn()} onStop={onStop} isStreaming />)

    await userEvent.click(screen.getByRole("button", { name: /stop/i }))

    expect(onStop).toHaveBeenCalledOnce()
  })
})

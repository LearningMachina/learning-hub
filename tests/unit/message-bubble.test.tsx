import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { MessageBubble } from "@/components/shared/message-bubble"

describe("MessageBubble", () => {
  it("renders user message content", () => {
    render(
      <MessageBubble
        message={{ role: "user", content: "What is GPIO?" }}
      />,
    )

    expect(screen.getByText("What is GPIO?")).toBeInTheDocument()
  })

  it("renders assistant message with markdown", () => {
    render(
      <MessageBubble
        message={{ role: "assistant", content: "**GPIO** stands for General Purpose Input/Output." }}
      />,
    )

    expect(screen.getByText(/GPIO/)).toBeInTheDocument()
  })

  it("shows streaming cursor when isStreaming", () => {
    render(
      <MessageBubble
        message={{ role: "assistant", content: "Thinking..." }}
        isStreaming
      />,
    )

    expect(screen.getByLabelText(/generating response/i)).toBeInTheDocument()
  })

  it("shows loading spinner when streaming with empty content", () => {
    render(
      <MessageBubble
        message={{ role: "assistant", content: "" }}
        isStreaming
      />,
    )

    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(screen.getByText("Thinking…")).toBeInTheDocument()
  })

  it("renders code-example-header for a message with one code block", () => {
    const { container } = render(
      <MessageBubble
        message={{
          role: "assistant",
          content: "Here is some code:\n\n```js\nconsole.log(\"hello\")\n```",
        }}
      />,
    )

    const headers = container.querySelectorAll(".code-example-header")
    expect(headers).toHaveLength(1)
    expect(screen.getByText("Example")).toBeInTheDocument()
  })

  it("renders two code-example-headers for a message with two code blocks", () => {
    const { container } = render(
      <MessageBubble
        message={{
          role: "assistant",
          content:
            "Here is some code:\n\n```js\nconsole.log(\"hello\")\n```\n\nAnd more:\n\n```python\nprint(\"world\")\n```",
        }}
      />,
    )

    const headers = container.querySelectorAll(".code-example-header")
    expect(headers).toHaveLength(2)
    // CSS counters will render "1" and "2" via ::after — jsdom can't verify pseudo-elements
    // but the counter-increment class ensures correct numbering in the browser
    const labels = container.querySelectorAll(".code-example-label")
    expect(labels).toHaveLength(2)
  })

  it("does not render code-example-headers for user messages", () => {
    const { container } = render(
      <MessageBubble
        message={{
          role: "user",
          content: "Here is some code:\n\n```js\nconsole.log(\"hello\")\n```",
        }}
      />,
    )

    const headers = container.querySelectorAll(".code-example-header")
    expect(headers).toHaveLength(0)
  })

  it("does not show cursor when not streaming", () => {
    render(
      <MessageBubble
        message={{ role: "assistant", content: "Done" }}
      />,
    )

    expect(screen.queryByLabelText(/generating response/i)).not.toBeInTheDocument()
  })
})

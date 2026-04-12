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

  it("does not show cursor when not streaming", () => {
    render(
      <MessageBubble
        message={{ role: "assistant", content: "Done" }}
      />,
    )

    expect(screen.queryByLabelText(/generating response/i)).not.toBeInTheDocument()
  })
})

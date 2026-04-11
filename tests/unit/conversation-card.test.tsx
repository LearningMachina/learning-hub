import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"

const pushMock = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => "/history",
}))

const { ConversationCard } = await import(
  "@/components/features/conversation-card"
)

describe("ConversationCard", () => {
  beforeEach(() => {
    pushMock.mockClear()
  })

  it("renders title and message count", () => {
    render(
      <ConversationCard
        id="c1"
        title="Test Chat"
        messageCount={5}
        updatedAt={new Date().toISOString()}
        onDelete={vi.fn()}
      />,
    )
    expect(screen.getByText("Test Chat")).toBeInTheDocument()
    expect(screen.getByText("5 messages")).toBeInTheDocument()
  })

  it("renders 'Untitled Conversation' when title is null", () => {
    render(
      <ConversationCard
        id="c1"
        title={null}
        messageCount={0}
        updatedAt={new Date().toISOString()}
        onDelete={vi.fn()}
      />,
    )
    expect(screen.getByText("Untitled Conversation")).toBeInTheDocument()
  })

  it("navigates on click", () => {
    render(
      <ConversationCard
        id="abc"
        title="My Chat"
        messageCount={3}
        updatedAt={new Date().toISOString()}
        onDelete={vi.fn()}
      />,
    )
    // Click the card
    fireEvent.click(screen.getByText("My Chat"))
    expect(pushMock).toHaveBeenCalledWith("/c/abc")
  })

  it("has delete button with accessible label", () => {
    render(
      <ConversationCard
        id="c1"
        title="Test"
        messageCount={1}
        updatedAt={new Date().toISOString()}
        onDelete={vi.fn()}
      />,
    )
    expect(
      screen.getByRole("button", { name: /delete conversation/i }),
    ).toBeInTheDocument()
  })
})

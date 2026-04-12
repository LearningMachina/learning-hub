import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { SidebarProvider } from "@/components/ui/sidebar"
import { CoursePanelProvider } from "@/components/features/courses/course-panel-context"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/history",
}))

// Mock fetch for ConversationList inside HistoryPage
vi.spyOn(globalThis, "fetch").mockResolvedValue({
  ok: true,
  json: () => Promise.resolve({ conversations: [], total: 0 }),
} as unknown as Response)

const { default: HistoryPage } = await import("@/app/history/page")

describe("HistoryPage", () => {
  it("renders the heading", () => {
    render(
      <SidebarProvider>
        <CoursePanelProvider>
          <HistoryPage />
        </CoursePanelProvider>
      </SidebarProvider>,
    )
    expect(
      screen.getByRole("heading", { name: /learning hub/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/conversation history/i)).toBeInTheDocument()
  })
})

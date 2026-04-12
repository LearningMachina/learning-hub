import { Bot } from "lucide-react"

export function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center p-8">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Bot className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold tracking-tight">Hello, I&apos;m AVA 👋</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          Your personal learning robot. I&apos;m here to help you learn what you want to learn.
          Browse courses with the 📖 button above, or just type a question below to get started.
        </p>
      </div>
    </div>
  )
}

export function StreamingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-2" role="status" aria-label="Generating response">
      <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.3s]" />
      <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.15s]" />
      <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" />
      <span className="sr-only">Generating response…</span>
    </div>
  )
}

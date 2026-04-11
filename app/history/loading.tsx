import { Skeleton } from "@/components/ui/skeleton"

export default function HistoryLoading() {
  return (
    <div className="flex flex-col h-full">
      <header className="border-b px-6 py-4">
        <Skeleton className="h-7 w-48" />
      </header>
      <div className="flex-1 p-6 max-w-3xl mx-auto w-full space-y-3">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    </div>
  )
}

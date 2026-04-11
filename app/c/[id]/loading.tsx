import { Skeleton } from "@/components/ui/skeleton"

export default function ChatLoading() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b px-4 py-2">
        <Skeleton className="h-6 w-32" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-8" />
        </div>
      </header>
      <div className="flex-1 flex flex-col gap-4 p-4">
        <Skeleton className="h-16 w-3/4" />
        <Skeleton className="h-24 w-4/5 ml-auto" />
        <Skeleton className="h-16 w-3/4" />
      </div>
      <div className="border-t p-4">
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  )
}

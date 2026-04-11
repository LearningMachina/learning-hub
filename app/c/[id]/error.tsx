"use client"

import { ErrorAlert } from "@/components/shared/error-alert"

export default function ChatError({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <ErrorAlert message={error.message} onRetry={reset} />
    </div>
  )
}

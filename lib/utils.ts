import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function formatRelativeDate(date: string | Date, now?: Date): string {
  const d = typeof date === "string" ? new Date(date) : date
  const ref = now ?? new Date()
  const diff = ref.getTime() - d.getTime()

  if (diff < 0) return "just now"
  if (diff < MINUTE) return "just now"
  if (diff < HOUR) {
    const mins = Math.floor(diff / MINUTE)
    return `${mins} minute${mins === 1 ? "" : "s"} ago`
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR)
    return `${hours} hour${hours === 1 ? "" : "s"} ago`
  }
  if (diff < 7 * DAY) {
    const days = Math.floor(diff / DAY)
    return `${days} day${days === 1 ? "" : "s"} ago`
  }

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

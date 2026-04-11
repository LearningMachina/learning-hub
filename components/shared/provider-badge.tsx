"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { HardDrive, Cloud, AlertCircle } from "lucide-react"

interface HealthData {
  status: string
  llm: { status: string; message?: string }
}

export function ProviderBadge() {
  const [health, setHealth] = useState<HealthData | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/health")
        if (!res.ok) throw new Error("Health check failed")
        const data = (await res.json()) as HealthData
        setHealth(data)
        setError(false)
      } catch {
        setError(true)
      }
    }
    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [])

  if (error) {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertCircle className="h-3 w-3" aria-hidden="true" />
        Disconnected
      </Badge>
    )
  }

  if (!health) {
    return (
      <Badge variant="secondary" className="gap-1 animate-pulse">
        Connecting…
      </Badge>
    )
  }

  const providerName = process.env.NEXT_PUBLIC_LLM_PROVIDER ?? "ollama"
  const isOllama = providerName === "ollama"

  return (
    <Badge
      variant={isOllama ? "secondary" : "outline"}
      className="gap-1"
    >
      {isOllama ? (
        <HardDrive className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Cloud className="h-3 w-3" aria-hidden="true" />
      )}
      {isOllama ? "Local" : "Cloud"}
      <span
        className={`ml-1 h-2 w-2 rounded-full ${
          health.llm.status === "connected" ? "bg-green-500" : "bg-red-500"
        }`}
        role="status"
        aria-label={health.llm.status === "connected" ? "Connected" : "Error"}
      >
        <span className="sr-only">
          {health.llm.status === "connected" ? "Connected" : "Error"}
        </span>
      </span>
    </Badge>
  )
}

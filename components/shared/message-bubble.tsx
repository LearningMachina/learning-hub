"use client"

import { useState } from "react"
import ReactMarkdown from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import { Copy, Check, User, Bot, Loader2, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Message, CourseSource } from "@/types"

interface MessageBubbleProps {
  message: Message
  isStreaming?: boolean
  onSourceClick?: (courseId: string, section?: string) => void
}

export function MessageBubble({ message, isStreaming = false, onSourceClick }: MessageBubbleProps) {
  const isUser = message.role === "user"
  const isWaiting = isStreaming && !message.content

  return (
    <div
      className={cn(
        "flex gap-3 max-w-[85%]",
        isUser ? "ml-auto flex-row-reverse" : "mr-auto",
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground",
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={cn(
          "rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground",
        )}
      >
        {isWaiting ? (
          <div className="flex items-center gap-2 text-muted-foreground" role="status">
            <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
            <span className="text-sm">Thinking…</span>
          </div>
        ) : isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown
                rehypePlugins={[rehypeHighlight]}
                components={{
                  pre({ children, ...props }) {
                    return (
                      <div className="relative group">
                        <div className="code-example-header flex items-center justify-between px-3 py-1.5 bg-muted/50 border-b border-border rounded-t-md">
                          <span className="text-xs font-medium text-muted-foreground">
                            Example <span className="code-example-label" />
                          </span>
                          <CopyButton content={String(children)} />
                        </div>
                        <pre {...props}>{children}</pre>
                      </div>
                    )
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
            {message.sources && message.sources.length > 0 && (
              <SourceBadges sources={message.sources} onSourceClick={onSourceClick} />
            )}
          </>
        )}
        {isStreaming && message.content && (
          <span className="inline-block w-2 h-4 ml-1 bg-current motion-safe:animate-pulse" aria-label="Generating response" />
        )}
      </div>
    </div>
  )
}

function CopyButton({ content }: { content: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-6 w-6 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
      onClick={handleCopy}
      aria-label="Copy code"
    >
      {copied ? (
        <Check className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3" aria-hidden="true" />
      )}
    </Button>
  )
}

function SourceBadges({
  sources,
  onSourceClick,
}: {
  sources: CourseSource[]
  onSourceClick?: (courseId: string, section?: string) => void
}) {
  // Deduplicate by course_id
  const unique = sources.filter(
    (s, i, arr) => arr.findIndex((a) => a.course_id === s.course_id) === i,
  )

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <BookOpen className="h-3 w-3" aria-hidden="true" />
        Sources:
      </span>
      {unique.map((source) => (
        <button
          key={source.course_id}
          onClick={() => onSourceClick?.(source.course_id, source.section)}
          className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors cursor-pointer"
          title={`${source.stage} — ${source.title} — ${source.section}`}
        >
          {source.title}
        </button>
      ))}
    </div>
  )
}

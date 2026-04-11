# LearningMachina — Learning Hub Architecture

Backend API and web frontend for the LearningMachina platform.  
Receives student questions, forwards them to an LLM, stores the Q&A exchange in PostgreSQL, and returns the answer.

Students interact with the robot in two ways:

| Channel | Input | Output | Client |
|---------|-------|--------|--------|
| **Voice** | Speech → STT → text | Text → TTS → speech | [voice](https://github.com/LearningMachina/voice) app |
| **Web chat** | Typed text | Rendered text (streamed) | learning-hub frontend (Next.js) |

Both channels use the same `/api/*` endpoints — the API is client-agnostic.

---

## Architecture

```
┌──────────┐                ┌──────────────────────────────────┐
│  voice   │  HTTP/JSON     │         learning-hub             │
│  (STT /  │ ──────────────▶│                                  │              ┌─────────────┐
│   TTS)   │ ◀──────────────│  ┌────────────┐  ┌───────────┐   │  LLM_PROVIDER │             │
└──────────┘                │  │  Next.js   │  │  Fastify  │   │─────────────▶│  Ollama     │
                            │  │  15 App    │  │  API      │   │◀─────────────│  (local)    │
┌──────────┐                │  │  Router +  │──│  /api/*   │   │              └─────────────┘
│  browser │ ──────────────▶│  │  shadcn/ui │  └───────────┘   │         OR
│          │ ◀──────────────│  └────────────┘                  │              ┌─────────────┐
└──────────┘                │                                  │─────────────▶│  Google     │
                            │                                  │◀─────────────│  Gemini API │
                            │                                  │              └─────────────┘
                            │                                  │──▶ PostgreSQL
                            └──────────────────────────────────┘      (Q&A store)
```

> **LLM provider is `.env`-driven.** Set `LLM_PROVIDER=ollama` for local inference
> or `LLM_PROVIDER=gemini` for the Google Gemini API. This lets you run on
> GPU-constrained hardware (e.g. RTX 2060 6 GB running Whisper + Kokoro) by
> offloading the LLM to the cloud, or go fully offline with Ollama when GPU
> headroom is available.

**Flow A — Voice (robot interaction):**
1. Student speaks → voice app converts speech to text (STT)
2. Voice app sends text to `POST /api/ask` or `/api/ask/stream`
3. Learning-hub forwards the question (with conversation context) to the configured LLM
4. LLM response is stored in PostgreSQL alongside the question
5. Answer is returned to the voice app
6. Voice app speaks the answer (TTS)

**Flow B — Web chat (browser):**
1. Student types a question in the Next.js chat UI
2. Frontend calls `POST /api/ask/stream` (or `/api/ask`)
3. Same backend logic: LLM call → store in PostgreSQL → return answer
4. Answer streams into the chat UI in real time

---

## Base URL

```
http://localhost:3000
```

All endpoints are prefixed with `/api`.  
Responses use `Content-Type: application/json` unless noted otherwise.

---

## Authentication

> **v1:** No authentication (local / trusted network).  
> Future versions may add API key or JWT-based auth.

---

## Endpoints

### Overview

| Method   | Endpoint                   | Description                                |
|----------|----------------------------|--------------------------------------------|
| `GET`    | `/api/health`              | Service health (LLM & DB connectivity)     |
| `GET`    | `/api/models`              | List available LLM models                  |
| `POST`   | `/api/ask`                 | Submit question, receive full answer        |
| `POST`   | `/api/ask/stream`          | Submit question, receive SSE answer stream  |
| `GET`    | `/api/conversations`       | List past conversations                    |
| `GET`    | `/api/conversations/:id`   | Get conversation with full message history |
| `DELETE` | `/api/conversations/:id`   | Delete a conversation and its messages     |

---

### Health

#### `GET /api/health`

Returns service health including LLM and database connectivity.

**Response `200`**

```json
{
  "status": "ok",
  "version": "0.1.0",
  "llm": {
    "status": "connected",
    "provider": "ollama",
    "model": "llama3"
  },
  "db": {
    "status": "connected"
  }
}
```

> When `LLM_PROVIDER=gemini`, the `provider` field reads `"gemini"` and `model` reflects the active Gemini model.

**Example**

```bash
curl http://localhost:3000/api/health
```

---

### Models

#### `GET /api/models`

List available LLM models. Useful for the client to let the user pick a model.

**Response `200`**

```json
{
  "models": [
    { "id": "llama3", "name": "Llama 3", "provider": "ollama" },
    { "id": "mistral", "name": "Mistral 7B", "provider": "ollama" },
    { "id": "gemini-2.5-flash", "name": "Gemini 2.5 Flash", "provider": "gemini" },
    { "id": "gemini-2.5-pro", "name": "Gemini 2.5 Pro", "provider": "gemini" }
  ],
  "default": "llama3"
}
```

> The list is filtered to the active provider. If `LLM_PROVIDER=ollama`, only Ollama
> models appear. If `LLM_PROVIDER=gemini`, only Gemini models appear. The `default`
> reflects `DEFAULT_MODEL` from the `.env` file.

**Example**

```bash
curl http://localhost:3000/api/models
```

---

### Ask (synchronous)

#### `POST /api/ask`

Submit a student question and receive the full answer once the LLM finishes generating.

**Request body**

| Field             | Type   | Required | Description                                         |
|-------------------|--------|----------|-----------------------------------------------------|
| `question`        | string | ✅       | The student's question (plain text)                 |
| `conversation_id` | string | —        | Continue an existing conversation (omit to start new) |
| `model`           | string | —        | Override the default LLM model                      |

```json
{
  "question": "What is a GPIO pin?",
  "conversation_id": null,
  "model": "llama3"
}
```

**Response `200`**

```json
{
  "answer": "A GPIO (General-Purpose Input/Output) pin is a digital signal pin on a microcontroller or single-board computer like the Raspberry Pi. It can be configured as either an input (to read sensors, buttons) or an output (to control LEDs, motors). GPIO pins operate at logic levels, typically 3.3V or 5V.",
  "conversation_id": "conv_a1b2c3d4",
  "message_id": "msg_x7y8z9",
  "model": "llama3",
  "usage": {
    "prompt_tokens": 24,
    "completion_tokens": 68
  },
  "created_at": "2026-04-09T17:30:00.000Z"
}
```

**Example — new conversation**

```bash
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What is a GPIO pin?"}'
```

**Example — follow-up in same conversation**

```bash
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{
    "question": "How do I use one with Python?",
    "conversation_id": "conv_a1b2c3d4"
  }'
```

---

### Ask (streaming)

#### `POST /api/ask/stream`

Same as `/api/ask` but returns the answer as a **Server-Sent Events** stream.  
Each event delivers a chunk of the answer as it is generated.  
The voice app can start TTS playback before the full response is complete.

**Request body** — identical to `POST /api/ask`.

**Response `200`** — `Content-Type: text/event-stream`

```
event: chunk
data: {"text": "A GPIO "}

event: chunk
data: {"text": "(General-Purpose "}

event: chunk
data: {"text": "Input/Output) pin is..."}

event: done
data: {"conversation_id": "conv_a1b2c3d4", "message_id": "msg_x7y8z9", "model": "llama3", "usage": {"prompt_tokens": 24, "completion_tokens": 68}}
```

**Example**

```bash
curl -N -X POST http://localhost:3000/api/ask/stream \
  -H "Content-Type: application/json" \
  -d '{"question": "Explain PWM in simple terms"}'
```

---

### Conversations

#### `GET /api/conversations`

List past conversations, newest first.

**Query parameters**

| Param    | Type   | Default | Description            |
|----------|--------|---------|------------------------|
| `limit`  | number | 20      | Max results to return  |
| `offset` | number | 0       | Pagination offset      |

**Response `200`**

```json
{
  "conversations": [
    {
      "id": "conv_a1b2c3d4",
      "title": "GPIO pins",
      "message_count": 4,
      "created_at": "2026-04-09T17:30:00.000Z",
      "updated_at": "2026-04-09T17:35:00.000Z"
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}
```

**Example**

```bash
curl http://localhost:3000/api/conversations?limit=10
```

---

#### `GET /api/conversations/:id`

Get a single conversation with its full message history.

**Response `200`**

```json
{
  "id": "conv_a1b2c3d4",
  "title": "GPIO pins",
  "messages": [
    {
      "id": "msg_a1",
      "role": "user",
      "content": "What is a GPIO pin?",
      "created_at": "2026-04-09T17:30:00.000Z"
    },
    {
      "id": "msg_a2",
      "role": "assistant",
      "content": "A GPIO (General-Purpose Input/Output) pin is a digital signal pin on a microcontroller...",
      "model": "llama3",
      "usage": { "prompt_tokens": 24, "completion_tokens": 68 },
      "created_at": "2026-04-09T17:30:01.500Z"
    },
    {
      "id": "msg_a3",
      "role": "user",
      "content": "How do I use one with Python?",
      "created_at": "2026-04-09T17:32:00.000Z"
    },
    {
      "id": "msg_a4",
      "role": "assistant",
      "content": "You can use the `gpiozero` library...",
      "model": "llama3",
      "usage": { "prompt_tokens": 112, "completion_tokens": 95 },
      "created_at": "2026-04-09T17:32:02.000Z"
    }
  ],
  "created_at": "2026-04-09T17:30:00.000Z",
  "updated_at": "2026-04-09T17:32:02.000Z"
}
```

**Example**

```bash
curl http://localhost:3000/api/conversations/conv_a1b2c3d4
```

---

#### `DELETE /api/conversations/:id`

Delete a conversation and all its messages.

**Response `204`** — No content.

```bash
curl -X DELETE http://localhost:3000/api/conversations/conv_a1b2c3d4
```

---

## Error Responses

All errors follow a consistent shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Field 'question' is required"
  }
}
```

| HTTP Status | Code                | When                                          |
|-------------|---------------------|-----------------------------------------------|
| `400`       | `VALIDATION_ERROR`  | Missing or invalid request fields             |
| `404`       | `NOT_FOUND`         | Conversation or resource does not exist        |
| `502`       | `LLM_UNAVAILABLE`   | LLM backend is unreachable or returned error  |
| `503`       | `DB_UNAVAILABLE`    | Database connection failed                    |
| `500`       | `INTERNAL_ERROR`    | Unexpected server error                       |

---

## Web App (Chat UI)

The learning-hub ships a **Next.js 15 (App Router)** frontend with **shadcn/ui** components that gives students a browser-based chat interface to the same API the voice app uses. No STT/TTS involved — just typed text in, streamed text out.

### Frontend Tech Stack

| Layer | Tool | Notes |
|---|---|---|
| Framework | Next.js 15 (App Router) | RSC-first; `app/` directory |
| UI Components | shadcn/ui | Radix UI + Tailwind CSS v4; source owned by the app |
| Styling | Tailwind CSS v4 | CSS-first config with design tokens |
| Language | TypeScript 5.x (`strict: true`) | No `any`; Zod for runtime validation |
| Forms | React Hook Form + Zod | Validated inputs with shadcn/ui `<Form>` |
| State | Server Components + `useState` for UI | No client-side data store needed |
| Icons | Lucide React | Consistent icon set from shadcn/ui |
| Theme | next-themes | Dark / light mode with `class` strategy |
| Testing | Vitest + React Testing Library + Playwright | Unit, component, E2E |
| Package Manager | pnpm | Fast, workspace-aware |

### Project Structure

```
app/
  layout.tsx              # Root layout — fonts, providers, metadata, sidebar
  page.tsx                # Chat view — new conversation (redirects to /c/new)
  c/
    [id]/
      page.tsx            # Chat view — existing or new conversation
      loading.tsx         # Skeleton fallback while conversation loads
      error.tsx           # Error boundary for failed conversation loads
  history/
    page.tsx              # List of past conversations
    loading.tsx           # Skeleton for history list
  api/                    # Fastify handles /api/* — Next.js proxies in dev
  globals.css             # Tailwind base + shadcn/ui theme tokens
components/
  ui/                     # shadcn/ui generated components (Button, Card, Input, …)
  chat/
    chat-layout.tsx       # Full chat page layout (sidebar + main area)
    message-list.tsx      # Scrollable message list with auto-scroll
    message-bubble.tsx    # Single message (user or assistant) with markdown
    chat-composer.tsx     # Input bar: textarea + send/stop button
    streaming-indicator.tsx  # Animated dots / progress while LLM streams
    empty-state.tsx       # Shown when conversation has no messages yet
  history/
    conversation-list.tsx # List of past conversations with search/filter
    conversation-card.tsx # Single conversation preview card
  shared/
    provider-badge.tsx    # Shows active LLM provider + model (e.g. "Local: llama3")
    app-sidebar.tsx       # Sidebar with nav, new chat button, history link
    theme-toggle.tsx      # Dark/light mode switch
    error-alert.tsx       # Reusable error display with retry action
lib/
  actions/                # Server Actions (future: conversation management)
  validations/            # Zod schemas (shared between client & server)
    ask.ts                # AskSchema: { question, conversation_id?, model? }
  env.ts                  # Zod-validated environment variables (server-only)
  utils.ts                # cn() utility, date formatting helpers
hooks/
  use-chat-stream.ts      # SSE streaming hook for /api/ask/stream
  use-scroll-anchor.ts    # Auto-scroll to latest message
types/
  index.ts                # Shared TypeScript types (Message, Conversation, etc.)
tests/
  unit/                   # Vitest — pure functions, hooks
  integration/            # Vitest + RTL — component behaviour
  e2e/                    # Playwright — critical user flows
```

### Pages

| Route               | Component                 | Description                          |
|----------------------|---------------------------|--------------------------------------|
| `/`                  | Redirect → `/c/new`       | Start a new conversation             |
| `/c/new`             | `ChatLayout` + empty state | Fresh conversation, no messages yet  |
| `/c/:id`             | `ChatLayout` + messages    | Existing conversation                |
| `/history`           | `ConversationList`         | Browsable list of past conversations |

### UI Component Specifications

#### Chat Layout (`chat-layout.tsx`)

The main chat interface, used on `/c/new` and `/c/:id`.

```
┌─────────────────────────────────────────────────────────┐
│ ┌───────────┐  ┌─────────────────────────────────────┐  │
│ │           │  │  ProviderBadge    ThemeToggle        │  │
│ │  Sidebar  │  ├─────────────────────────────────────┤  │
│ │           │  │                                     │  │
│ │  [+ New]  │  │         MessageList                 │  │
│ │           │  │                                     │  │
│ │  Recent:  │  │  ┌─────────────────────────────┐    │  │
│ │  • GPIO…  │  │  │ 🧑 What is a GPIO pin?     │    │  │
│ │  • PWM…   │  │  └─────────────────────────────┘    │  │
│ │           │  │  ┌─────────────────────────────┐    │  │
│ │  ──────   │  │  │ 🤖 A GPIO pin is a general… │    │  │
│ │  History  │  │  │    (markdown rendered)       │    │  │
│ │           │  │  └─────────────────────────────┘    │  │
│ │           │  │                                     │  │
│ │           │  ├─────────────────────────────────────┤  │
│ │           │  │  ChatComposer                       │  │
│ │           │  │  ┌─────────────────────────┐ [Send] │  │
│ │           │  │  │ Ask a question…          │ [Stop] │  │
│ │           │  │  └─────────────────────────┘        │  │
│ └───────────┘  └─────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

**shadcn/ui components used:**
- `Card` — message bubbles
- `Button` — send, stop, new chat, sidebar actions
- `Textarea` — chat input (auto-resizing)
- `ScrollArea` — message list with custom scrollbar
- `Separator` — visual dividers
- `Sheet` — mobile sidebar (slides in from left)
- `Badge` — provider/model indicator
- `Tooltip` — icon button labels

**Behaviour:**
- Messages auto-scroll to bottom on new content; user scroll-up pauses auto-scroll
- Send button → Stop button while streaming (aborts the SSE connection)
- `Enter` sends, `Shift+Enter` inserts newline
- Empty textarea disables the Send button
- Sidebar collapses to a hamburger menu on viewports < 768px (`Sheet` component)

#### Message Bubble (`message-bubble.tsx`)

| Prop | Type | Description |
|---|---|---|
| `role` | `"user" \| "assistant"` | Determines alignment and styling |
| `content` | `string` | Message text (markdown for assistant) |
| `isStreaming` | `boolean` | Shows animated cursor at end |
| `model` | `string?` | Shown as subtle label on assistant messages |

- **User messages:** right-aligned, `bg-primary text-primary-foreground`, rounded-lg
- **Assistant messages:** left-aligned, `bg-muted`, rendered as markdown (code blocks, lists, bold, etc.)
- Use `react-markdown` with `rehype-highlight` for syntax-highlighted code blocks
- Copy-to-clipboard button on code blocks (shadcn `Button` variant `ghost` + `size="icon"`)

#### Chat Composer (`chat-composer.tsx`)

```tsx
// Simplified structure
<div className="border-t p-4">
  <form className="flex items-end gap-2">
    <Textarea
      placeholder="Ask a question…"
      rows={1}
      className="min-h-[40px] max-h-[200px] resize-none"
      onKeyDown={handleKeyDown}   // Enter to send, Shift+Enter for newline
      aria-label="Type your question"
    />
    {streaming ? (
      <Button variant="destructive" size="icon" onClick={stop} aria-label="Stop generating">
        <Square className="h-4 w-4" />
      </Button>
    ) : (
      <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Send message">
        <SendHorizontal className="h-4 w-4" />
      </Button>
    )}
  </form>
</div>
```

#### Provider Badge (`provider-badge.tsx`)

A small indicator in the chat header showing the active LLM backend.

```tsx
<Badge variant="outline" className="gap-1.5">
  {provider === "ollama" ? (
    <HardDrive className="h-3 w-3" />   // local icon
  ) : (
    <Cloud className="h-3 w-3" />       // cloud icon
  )}
  {provider === "ollama" ? "Local" : "Cloud"}: {model}
</Badge>
```

- Fetches from `GET /api/health` on mount
- Shows `"Local: llama3"` or `"Cloud: gemini-2.5-flash"`
- Red dot / warning icon if health check fails

#### Conversation History (`conversation-list.tsx`)

```
┌─────────────────────────────────────────┐
│  Conversation History          [+ New]  │
├─────────────────────────────────────────┤
│  🔍 Search conversations…               │
├─────────────────────────────────────────┤
│  ┌─────────────────────────────────┐    │
│  │ GPIO pins            4 messages │    │
│  │ Apr 9, 2026                  🗑️ │    │
│  └─────────────────────────────────┘    │
│  ┌─────────────────────────────────┐    │
│  │ PWM explained        2 messages │    │
│  │ Apr 8, 2026                  🗑️ │    │
│  └─────────────────────────────────┘    │
│                                         │
│           Load more…                    │
└─────────────────────────────────────────┘
```

**shadcn/ui components:** `Card`, `Input` (search), `Button`, `AlertDialog` (delete confirm)

- Fetches from `GET /api/conversations`
- Client-side search filters by title
- Delete triggers `AlertDialog` → `DELETE /api/conversations/:id`
- Click navigates to `/c/:id`

### SSE Streaming Hook

```tsx
// hooks/use-chat-stream.ts
"use client"
import { useState, useCallback, useRef } from "react"
import type { Message } from "@/types"

interface UseChatStreamOptions {
  conversationId: string | null
  onConversationCreated?: (id: string) => void
}

export function useChatStream({ conversationId, onConversationCreated }: UseChatStreamOptions) {
  const [messages, setMessages] = useState<Message[]>([])
  const [streaming, setStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const send = useCallback(async (question: string) => {
    if (!question.trim() || streaming) return

    setMessages((prev) => [...prev, { role: "user", content: question }])
    setMessages((prev) => [...prev, { role: "assistant", content: "" }])
    setStreaming(true)

    const controller = new AbortController()
    abortRef.current = controller

    const res = await fetch("/api/ask/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, conversation_id: conversationId }),
      signal: controller.signal,
    })

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let assistantContent = ""

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        for (const line of decoder.decode(value).split("\n")) {
          if (!line.startsWith("data: ")) continue
          const data = JSON.parse(line.slice(6))

          if (data.text) {
            assistantContent += data.text
            setMessages((prev) => {
              const updated = [...prev]
              updated[updated.length - 1] = { role: "assistant", content: assistantContent }
              return updated
            })
          }

          if (data.conversation_id) {
            onConversationCreated?.(data.conversation_id)
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") throw err
    } finally {
      setStreaming(false)
      abortRef.current = null
    }
  }, [conversationId, streaming, onConversationCreated])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  return { messages, setMessages, streaming, send, stop }
}
```

### Loading, Error & Empty States

Every async view implements three states using Next.js conventions:

| State | File | Component | UX |
|---|---|---|---|
| Loading | `loading.tsx` | Skeleton shimmer matching layout shape | Prevents layout shift |
| Error | `error.tsx` | `ErrorAlert` with retry button | `role="alert"`, auto-focus |
| Empty | inline | `EmptyState` illustration + prompt | Invites first interaction |

**Chat empty state** — shown in `/c/new`:
```tsx
<div className="flex flex-col items-center justify-center h-full text-center gap-4">
  <Bot className="h-12 w-12 text-muted-foreground" />
  <div>
    <h2 className="text-xl font-semibold">Ask me anything</h2>
    <p className="text-sm text-muted-foreground">
      I'm your AI learning coach. Ask about GPIO pins, Python, robotics — anything from the curriculum.
    </p>
  </div>
</div>
```

**LLM unavailable state** — shown when health check returns `llm.status !== "connected"`:
- Banner at top of chat: `"LLM is unavailable — check your .env configuration"`
- Composer input is disabled with explanatory tooltip

**DB unavailable state** — shown when health check returns `db.status !== "connected"`:
- Full-page error with retry; no chat possible without storage

### Accessibility Requirements

- All interactive elements keyboard-navigable (Tab / Shift+Tab / Enter / Escape)
- `Enter` to send, `Shift+Enter` for newline, `Escape` to cancel/close sidebar
- Focus ring visible on all interactive elements (Tailwind `ring` utilities)
- `aria-label` on all icon-only buttons (Send, Stop, Delete, Theme toggle)
- `aria-live="polite"` on the message list for screen reader announcements of new messages
- `role="alert"` on error states
- Color contrast meets WCAG 2.1 AA (4.5:1 text, 3:1 UI elements)
- Semantic HTML: `<nav>`, `<main>`, `<aside>` (sidebar), `<form>` (composer)

### Responsive Design

| Breakpoint | Layout |
|---|---|
| `≥ 1024px` (lg) | Sidebar always visible (240px), chat fills remaining width |
| `768–1023px` (md) | Sidebar collapsed by default, toggle button in header |
| `< 768px` (sm) | Sidebar as `Sheet` (slides from left), full-width chat |

- Chat composer sticks to bottom of viewport on all sizes
- Message bubbles have `max-w-[85%]` on mobile, `max-w-[65%]` on desktop
- History page uses single-column card layout on mobile

### Dark Mode

- Supported from day one via `next-themes` with `class` strategy
- Toggle via `ThemeToggle` button in the header (shadcn/ui `DropdownMenu` with Sun/Moon icons)
- All colors use shadcn/ui CSS variables — no hardcoded hex values
- Code blocks in assistant messages use theme-aware syntax highlighting

### Theme Tokens

```css
/* app/globals.css — extends shadcn/ui defaults */
@layer base {
  :root {
    /* shadcn/ui base tokens … */
    --user-bubble: 221.2 83.2% 53.3%;       /* primary blue */
    --user-bubble-foreground: 210 40% 98%;
    --assistant-bubble: 210 40% 96.1%;       /* muted */
    --assistant-bubble-foreground: 222.2 84% 4.9%;
    --provider-local: 142 76% 36%;           /* green — local indicator */
    --provider-cloud: 221 83% 53%;           /* blue — cloud indicator */
  }
  .dark {
    --user-bubble: 217.2 91.2% 59.8%;
    --user-bubble-foreground: 222.2 84% 4.9%;
    --assistant-bubble: 217.2 32.6% 17.5%;
    --assistant-bubble-foreground: 210 40% 98%;
    --provider-local: 142 71% 45%;
    --provider-cloud: 217 91% 60%;
  }
}
```

### Frontend Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "check": "pnpm typecheck && pnpm lint && pnpm test"
  }
}
```

### Conversation history page example

```tsx
// app/history/page.tsx — Server Component
import { ConversationList } from "@/components/history/conversation-list"

interface ConversationsResponse {
  conversations: {
    id: string
    title: string
    message_count: number
    updated_at: string
  }[]
  total: number
}

export default async function HistoryPage() {
  const res = await fetch("http://localhost:3000/api/conversations?limit=50", {
    cache: "no-store",
  })
  const data: ConversationsResponse = await res.json()

  return (
    <main className="container max-w-2xl py-8">
      <h1 className="text-2xl font-semibold mb-6">Conversation History</h1>
      <ConversationList conversations={data.conversations} />
    </main>
  )
}
```

---

## Voice App Integration

Minimal Python example showing how the **voice** app calls the learning-hub:

```python
import requests

HUB_URL = "http://localhost:3000"

def ask(question: str, conversation_id: str | None = None) -> dict:
    """Send a question to learning-hub and return the response."""
    payload = {"question": question}
    if conversation_id:
        payload["conversation_id"] = conversation_id

    resp = requests.post(f"{HUB_URL}/api/ask", json=payload)
    resp.raise_for_status()
    return resp.json()


# Usage
result = ask("What is a GPIO pin?")
print(result["answer"])
# → "A GPIO (General-Purpose Input/Output) pin is..."

# Follow-up in same conversation
result2 = ask("How do I use one with Python?", result["conversation_id"])
print(result2["answer"])
```

Streaming variant (for lower-latency TTS):

```python
import requests
import json

def ask_stream(question: str, conversation_id: str | None = None):
    """Stream answer chunks from learning-hub."""
    payload = {"question": question}
    if conversation_id:
        payload["conversation_id"] = conversation_id

    with requests.post(
        f"{HUB_URL}/api/ask/stream",
        json=payload,
        stream=True,
        headers={"Accept": "text/event-stream"}
    ) as resp:
        resp.raise_for_status()
        for line in resp.iter_lines(decode_unicode=True):
            if line.startswith("data: "):
                data = json.loads(line[6:])
                if "text" in data:
                    yield data["text"]  # feed directly to TTS buffer


# Usage — stream chunks to TTS
for chunk in ask_stream("Explain PWM in simple terms"):
    tts_engine.speak_chunk(chunk)  # pseudo-code
```

---

## Database Schema (PostgreSQL)

> Reference only — the hub owns and migrates this schema.

```sql
CREATE TABLE conversations (
    id          TEXT PRIMARY KEY,
    title       TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE messages (
    id                TEXT PRIMARY KEY,
    conversation_id   TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role              TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content           TEXT NOT NULL,
    model             TEXT,
    prompt_tokens     INTEGER,
    completion_tokens INTEGER,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at);
```

---

## Configuration (environment variables)

| Variable          | Default                    | Description                        |
|-------------------|----------------------------|------------------------------------|
| `PORT`            | `3000`                     | HTTP server port                   |
| `DATABASE_URL`    | `postgresql://localhost/learninghub` | PostgreSQL connection string |
| `LLM_PROVIDER`    | `ollama`                   | `ollama` or `gemini`               |
| `OLLAMA_URL`      | `http://localhost:11434`   | Ollama API base URL                |
| `DEFAULT_MODEL`   | `llama3`                   | Default model for active provider  |
| `GEMINI_API_KEY`  | —                          | Google Gemini API key (if provider=gemini) |
| `GEMINI_MODEL`    | `gemini-2.5-flash`         | Gemini model override              |
| `LLM_TIMEOUT_MS`  | `30000`                    | Request timeout for LLM calls      |

---

## LLM Provider Selection

The backend abstracts LLM access behind a provider interface. The active provider is
selected at startup via the `LLM_PROVIDER` environment variable in `.env`.

### `.env` example — local (Ollama)

```env
LLM_PROVIDER=ollama
OLLAMA_URL=http://localhost:11434
DEFAULT_MODEL=llama3
LLM_TIMEOUT_MS=30000
DATABASE_URL=postgresql://localhost/learninghub
```

### `.env` example — cloud (Google Gemini)

```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=AIza…your-key-here
GEMINI_MODEL=gemini-2.5-flash
DEFAULT_MODEL=gemini-2.5-flash
LLM_TIMEOUT_MS=30000
DATABASE_URL=postgresql://localhost/learninghub
```

### Provider interface (server-only)

```ts
// lib/llm/provider.ts
import "server-only"

export interface LlmProvider {
  ask(prompt: string, context: Message[]): Promise<string>
  askStream(prompt: string, context: Message[]): AsyncIterable<string>
  listModels(): Promise<Model[]>
  healthCheck(): Promise<{ status: "connected" | "error"; message?: string }>
}
```

Implementations live in `lib/llm/ollama.ts` and `lib/llm/gemini.ts`.  
A factory in `lib/llm/index.ts` reads `LLM_PROVIDER` and returns the correct instance:

```ts
// lib/llm/index.ts
import "server-only"
import { env } from "@/lib/env"
import { OllamaProvider } from "./ollama"
import { GeminiProvider } from "./gemini"
import type { LlmProvider } from "./provider"

export function createLlmProvider(): LlmProvider {
  switch (env.LLM_PROVIDER) {
    case "ollama":
      return new OllamaProvider(env.OLLAMA_URL, env.DEFAULT_MODEL)
    case "gemini":
      return new GeminiProvider(env.GEMINI_API_KEY, env.GEMINI_MODEL)
    default:
      throw new Error(`Unknown LLM_PROVIDER: ${env.LLM_PROVIDER}`)
  }
}
```

### GPU memory considerations

On a 6 GB GPU (e.g. RTX 2060) running the voice pipeline (Whisper STT + Kokoro TTS),
there may not be enough VRAM left for a local LLM. Recommended configurations:

| Setup | `LLM_PROVIDER` | Notes |
|---|---|---|
| Jetson Orin (8+ GB) — full offline | `ollama` | Whisper + Kokoro + small LLM fit in shared memory |
| RTX 2060 6 GB — voice active | `gemini` | Whisper + Kokoro use the GPU; LLM goes to cloud |
| RTX 2060 6 GB — no voice | `ollama` | Full GPU available for LLM |
| Any machine — internet available | `gemini` | Offload LLM to Google for fastest responses |

---

## Tech Stack (planned)

| Layer | Tool | Notes |
|---|---|---|
| Runtime | Node.js v24 | Native fetch, `--env-file`, `crypto` |
| Package Manager | pnpm | Workspace-aware, fast installs |
| API Framework | Fastify | JSON API, SSE streaming |
| Frontend | Next.js 15 (App Router) | RSC-first, `app/` directory |
| UI Components | shadcn/ui (Radix + Tailwind CSS v4) | Source owned by the app |
| Language | TypeScript 5.x (`strict: true`) | Zod for runtime validation |
| Database | PostgreSQL (Drizzle ORM) | Conversations + messages |
| LLM — local | Ollama REST API | Llama 3, Mistral, etc. |
| LLM — cloud | Google Gemini API (`@google/genai`) | Gemini 2.5 Flash / Pro |
| Streaming | Server-Sent Events (SSE) | Real-time answer delivery |
| Forms | React Hook Form + Zod | Validated inputs |
| Theming | next-themes | Dark / light mode |
| Testing | Vitest + React Testing Library + Playwright | Unit, component, E2E |
| Linting | ESLint (flat config) + Prettier | `@typescript-eslint` |

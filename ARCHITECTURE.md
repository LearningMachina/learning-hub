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
│  (STT /  │ ──────────────▶│                                  │   LLM API    ┌─────────────┐
│   TTS)   │ ◀──────────────│  ┌────────────┐  ┌───────────┐   │─────────────▶│ Ollama /    │
└──────────┘                │  │  Next.js   │  │  Fastify  │   │◀─────────────│ Cloud LLM   │
                            │  │  Frontend  │  │  API      │   │              └─────────────┘
┌──────────┐                │  │  (chat UI) │──│  /api/*   │   │
│  browser │ ──────────────▶│  └────────────┘  └───────────┘   │
│          │ ◀──────────────│                                  │──▶ PostgreSQL
└──────────┘                └──────────────────────────────────┘      (Q&A store)
```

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
    { "id": "gpt-4o-mini", "name": "GPT-4o Mini", "provider": "openai" }
  ],
  "default": "llama3"
}
```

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

The learning-hub ships a **Next.js** frontend that gives students a browser-based chat interface to the same API the voice app uses. No STT/TTS involved — just typed text in, streamed text out.

### Pages

| Route               | Description                          |
|----------------------|--------------------------------------|
| `/`                  | Chat view — new conversation         |
| `/c/:id`            | Chat view — existing conversation    |
| `/history`          | List of past conversations           |

### How it works

The frontend is a React app (Next.js App Router) that calls the Fastify API routes directly.  
In development, Next.js proxies `/api/*` to the Fastify backend.  
In production, both are served from the same origin.

### Chat component example (React)

```tsx
"use client";
import { useState, useRef } from "react";

export function Chat() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);

  async function send() {
    if (!input.trim() || streaming) return;

    const question = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setStreaming(true);

    // Call the streaming endpoint
    const res = await fetch("/api/ask/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, conversation_id: conversationId }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let assistantMsg = "";

    // Add placeholder for assistant message
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value);
      for (const line of text.split("\n")) {
        if (!line.startsWith("data: ")) continue;
        const data = JSON.parse(line.slice(6));

        if (data.text) {
          assistantMsg += data.text;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content: assistantMsg };
            return updated;
          });
        }

        if (data.conversation_id) {
          setConversationId(data.conversation_id);
        }
      }
    }

    setStreaming(false);
  }

  return (
    <div>
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={m.role}>{m.content}</div>
        ))}
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && send()}
        placeholder="Ask a question..."
      />
    </div>
  );
}
```

### Conversation history page example

```tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Conversation {
  id: string;
  title: string;
  message_count: number;
  updated_at: string;
}

export default function HistoryPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    fetch("/api/conversations?limit=50")
      .then((r) => r.json())
      .then((data) => setConversations(data.conversations));
  }, []);

  return (
    <ul>
      {conversations.map((c) => (
        <li key={c.id}>
          <Link href={`/c/${c.id}`}>
            {c.title} — {c.message_count} messages
          </Link>
        </li>
      ))}
    </ul>
  );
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
| `LLM_PROVIDER`    | `ollama`                   | `ollama` or `openai`               |
| `OLLAMA_URL`      | `http://localhost:11434`   | Ollama API base URL                |
| `OPENAI_API_KEY`  | —                          | OpenAI API key (if provider=openai)|
| `DEFAULT_MODEL`   | `llama3`                   | Default LLM model                  |

---

## Tech Stack (planned)

- **Runtime:** Node.js / TypeScript
- **API:** Fastify
- **Frontend:** Next.js (App Router) — chat UI
- **Database:** PostgreSQL (via Drizzle ORM)
- **LLM clients:** Ollama REST API / OpenAI SDK
- **Streaming:** Server-Sent Events (SSE)

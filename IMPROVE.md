# IMPROVE.md — Session Retrospective & Future Work

Lessons learned, environment gaps, and improvement ideas from the
Learning Hub implementation sessions (April 2026).

---

## 1. Environment Gaps

### Playwright / E2E Testing

Playwright needs system-level browser dependencies (`libglib2.0`, `libnss3`,
`libatk1.0`, `libcups2`, etc.) that are not installed in this Docker image and
`sudo` is unavailable. This blocked **2 of 56 steps** (10.1 Full chat E2E,
10.2 History E2E).

**Fix for future containers:**

```dockerfile
# Add to Dockerfile
RUN npx playwright install --with-deps chromium
```

Or provide a Docker image that already ships browser dependencies
(`mcr.microsoft.com/playwright:v1.x-jammy` is a good base).

### No `psql` binary

PostgreSQL CLI tools are not in the container, so schema setup and ad-hoc
queries had to go through Node.js `pg` client scripts. Installing
`postgresql-client` would speed up debugging.

```dockerfile
RUN apt-get update && apt-get install -y postgresql-client
```

### Missing `sudo`

Several one-off installs (`apt-get`) were impossible without `sudo`. Either
pre-install common tools or grant limited sudo access.

---

## 2. Framework & Library Surprises

### Next.js 16 instead of 15

`create-next-app@latest` installed **Next.js 16.2.3** instead of the expected
v15. This is fine but worth noting:

- `params` in route handlers and pages are now `Promise<{ id: string }>` and
  must be `await`ed.
- shadcn/ui uses **Base UI** primitives (not Radix) — the `asChild` prop is
  gone; use `render` prop or direct styling on triggers.

### Tailwind CSS v4

v4 uses a CSS-first config approach (`@theme inline`, `@custom-variant`) instead
of `tailwind.config.js`. The BRANDING.md spec assumed v3 syntax, so all tokens
had to be translated to CSS custom properties.

### Drizzle ORM returns `null`, not `undefined`

Nullable columns come back as `null`, and `text` columns with CHECK constraints
come back as `string` (not a union). Both required manual type casts:

```ts
role: m.role as "user" | "assistant"
model: m.model ?? undefined
```

### `vi.doMock` unreliable with ESM

Vitest's `vi.doMock` doesn't play well with already-cached modules. The fix is
top-level `vi.mock()` + top-level `await import()`:

```ts
vi.mock("@/lib/db/queries", () => ({ ... }))
const { handler } = await import("@/app/api/route")
```

### next-themes + jsdom

`next-themes` reads `window.matchMedia`, which doesn't exist in jsdom.
A global mock is required in the test setup file.

---

## 3. What Works Well

| Area | Notes |
|------|-------|
| **TDD loop** | Writing tests first caught type mismatches (e.g., `null` vs `undefined`) before runtime |
| **Drizzle + PostgreSQL integration tests** | Real DB tests found FK/cascade issues that unit mocks would have missed |
| **shadcn/ui CLI** | `pnpm dlx shadcn@latest add …` is fast and reliable for component scaffolding |
| **`fileParallelism: false`** | Solved all integration test race conditions in one line |
| **SSE streaming pattern** | `ReadableStream` + `TextEncoder` pattern works cleanly in Next.js route handlers |

---

## 4. Code Quality Improvements for Future Work

### Add E2E tests (once Playwright is available)

Priority flows to cover:

1. **Happy path chat** — type question → see streamed answer → URL updates to `/c/{id}`
2. **Conversation reload** — navigate to `/c/{id}` → see existing messages
3. **Delete conversation** — click delete in history → confirm → card disappears
4. **Theme toggle** — switch dark/light → verify CSS variables update
5. **Mobile sidebar** — verify sidebar collapses and trigger button works

### Improve error boundaries

- The chat page has `error.tsx` but it only shows a generic message. Add
  error classification (network, auth, rate-limit) with tailored UI.
- Add a global `app/error.tsx` for uncaught errors outside `/c/[id]`.

### Add loading skeletons for the sidebar

`AppSidebar` fetches conversations client-side with no loading indicator.
Add a skeleton state while `conversations` is empty and `loading` is true.

### Rate limiting / abuse prevention

The API routes have no rate limiting. Add middleware or use a library like
`@upstash/ratelimit` before going to production.

### Streaming abort cleanup

When the user navigates away mid-stream, the `AbortController` fires but the
server-side `ReadableStream` may keep running until the LLM finishes. Add a
server-side check for client disconnect.

### Test coverage

Current coverage is functional but not measured. Enable `v8` coverage in
`vitest.config.ts` and set thresholds:

```ts
coverage: {
  provider: "v8",
  reporter: ["text", "lcov"],
  thresholds: { lines: 80, functions: 80, branches: 75 },
}
```

### Conversation title generation

Conversations are stored with `title: null`. Add a post-first-message step that
asks the LLM to generate a short title (or extract keywords from the question).

### Optimistic UI for delete

`ConversationCard` delete waits for the API response before removing the card.
Switch to optimistic removal with rollback on failure for snappier UX.

### Accessibility

- Run `axe-core` automated checks in E2E tests once Playwright is available.
- Add skip-to-content link in the root layout.
- Audit focus trap behaviour in the delete confirmation dialog.

### Database

- Add indexes on `messages.conversation_id` and `conversations.updated_at`
  for faster queries at scale.
- Consider `created_at` index on messages for chronological pagination.
- Add a migration workflow (`drizzle-kit generate` → `drizzle-kit migrate`)
  instead of `drizzle-kit push` for production deployments.

---

## 5. Final Stats

| Metric | Value |
|--------|-------|
| Total plan steps | 62 (56 original + 4 post-launch + 2 bug fixes) |
| Completed | 60 |
| Blocked | 2 (Playwright E2E) |
| Test files | 28 |
| Tests passing | 113 (21 integration + 92 unit) |
| TypeScript | strict, zero errors |
| Build | production ✅ |
| Lint | zero warnings |

---

## 6. Architecture Improvements for the Future

### Multi-instance SSE / Scalable Real-time

The current EventBus is an **in-memory singleton** — it only works within a
single Node.js process. If the app is scaled to multiple instances (e.g. behind
a load balancer), SSE events from one instance won't reach clients connected to
another.

**Recommended approach:**
- Replace the in-memory EventBus with **PostgreSQL `LISTEN/NOTIFY`** or a
  lightweight **Redis Pub/Sub** channel. Both support multi-instance fan-out.
- For even higher scale, use a dedicated event bus (e.g. NATS, RabbitMQ) or
  **WebSocket** transport (Socket.IO / Hono WebSocket).
- Keep the EventBus interface (`subscribe` / `emit`) so the switch is a single
  adapter change, not a rewrite.

### API Versioning

All routes live under `/api/` with no version prefix. Before adding external
consumers beyond the voice app:
- Introduce `/api/v1/` prefixing.
- Add an OpenAPI spec (e.g. with `zod-openapi`) auto-generated from the Zod
  validation schemas already in use.

### Database Migrations

Currently using `drizzle-kit push` which is fine for dev but unsafe for
production. Switch to `drizzle-kit generate` → `drizzle-kit migrate` with
migration files committed to version control.

### Conversation Context Window Management

The full conversation history is sent to the LLM on every request. For long
conversations this will hit token limits and increase costs.

**Recommended approach:**
- Implement a sliding window (last N messages) with an optional summary of
  older messages generated by the LLM.
- Store `token_count` per message and use it to assemble context within budget.

### Authentication & Multi-tenancy

There is no auth layer. All conversations are visible to all users. Before any
multi-user deployment:
- Add authentication (NextAuth.js v5 / Clerk / Lucia).
- Add a `user_id` column to `conversations` and filter all queries by user.
- Add row-level security or middleware guards on API routes.

### Provider Abstraction — Streaming Protocol

Ollama and Gemini providers each implement their own streaming logic. As more
providers are added (OpenAI, Anthropic, local llama.cpp), consider:
- Adopting the **Vercel AI SDK** (`ai` package) which provides a unified
  streaming interface for all major providers.
- Or defining a `LlmProvider` interface with `ask()` and `askStream()` as async
  generators, which is already close to the current design.

---

## 7. UI/UX Improvements for the Future

### Conversation Title Auto-Generation

Conversations use the first 80 chars of the question as the title. Improve by:
- After the first assistant response, call the LLM with a lightweight prompt to
  generate a 3–5 word title.
- Show an editable title in the sidebar and chat header so users can rename.

### Message Editing & Regeneration

Users cannot edit a sent message or re-generate an assistant response. Add:
- "Edit" button on user messages that re-sends with updated text.
- "Regenerate" button on assistant messages that re-runs the LLM.

### Sidebar UX Enhancements

- **Search in sidebar**: Filter conversations by title or content (currently
  search is only on the history page).
- **Pinned conversations**: Let users pin important conversations to the top.
- **Date grouping**: Group conversations by "Today", "Yesterday", "Last week",
  "Older" like ChatGPT.
- **Loading skeleton**: Show skeleton items while conversations load.

### Streaming UX Polish

- Show **token count** or **words/second** during streaming for power users.
- Add **"scroll to bottom" floating button** when the user scrolls up during a
  stream, so they can jump back to the latest content.
- Improve the streaming cursor — consider a **typing dots animation** (three
  bouncing dots) instead of a static pulse bar.

### Mobile Responsiveness

- The sidebar should auto-collapse on mobile with a swipe gesture.
- The chat composer should stick to the bottom with proper safe-area insets for
  notched devices.
- Long code blocks should horizontally scroll without breaking the layout.

### Accessibility Audit

- Add a **skip-to-content** link in the root layout.
- Run `axe-core` automated checks once Playwright is available.
- Ensure **focus trap** works in the delete confirmation dialog.
- Add **keyboard shortcut** hints (e.g. `Ctrl+Enter` to send, `Esc` to stop).

### Dark Mode Polish

- Audit all components for sufficient contrast in dark mode (especially the
  assistant bubble background vs. code block backgrounds).
- Add a "system" theme option alongside "light" and "dark".

### Export & Share

- Let users **export a conversation** as Markdown or PDF.
- Add a **share link** feature that creates a read-only public URL for a
  conversation.

### Multi-model Comparison

- Add a **split-view** mode where the same question is sent to two models and
  responses are displayed side by side.
- Useful for comparing Ollama local models vs. Gemini cloud models.

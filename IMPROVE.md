# IMPROVE.md — Session Retrospective & Future Work

Lessons learned, environment gaps, and improvement ideas from the
Learning Hub implementation session (April 2026).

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
| Total plan steps | 56 |
| Completed | 54 |
| Blocked | 2 (Playwright E2E) |
| Test files | 26 |
| Tests passing | 104 (21 integration + 83 unit) |
| TypeScript | strict, zero errors |
| Build | production ✅ |
| Lint | zero warnings |

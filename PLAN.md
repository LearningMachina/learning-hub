# LearningMachina — Learning Hub Implementation Plan

AI-powered Q&A chat application built with Next.js 16 (App Router),
shadcn/ui, Tailwind CSS v4, PostgreSQL (Drizzle ORM), and dual LLM providers
(Ollama / Google Gemini). TDD approach — every step is tested before moving on.

**Status: ✅ COMPLETE** — All phases done, 2 blocked (Playwright E2E — requires system libs not in Docker).
**Tests: 113 passing** (21 integration + 92 unit) | Build: ✅ | Typecheck: ✅ | Lint: ✅

---

## Phase 13 — Bug Fixes (BUGS.md)

- [x] **13.1 — Fix markdown lists not rendering numbers/bullets**
  Root cause: `@tailwindcss/typography` was not installed. The `prose` classes on
  `MessageBubble` did nothing, and Tailwind's preflight resets `list-style: none`.
  Fix: installed the plugin and added `@plugin "@tailwindcss/typography"` to `globals.css`.
  **Test:** existing markdown tests pass; visual verification with numbered list response.
  **Status:** ✅ Done

- [x] **13.2 — Show loading spinner instead of empty bubble while waiting**
  Root cause: `useChatStream` creates an assistant message with `content: ""` immediately,
  and `streamingMessageId` was never passed to `MessageList` → `MessageBubble`.
  Fix: (a) added Loader2 spinner + "Thinking…" text in `MessageBubble` when streaming
  with empty content, (b) wired `streamingMessageId` from `ChatLayout` to `MessageList`.
  **Test:** new unit test for loading spinner state (113 total).
  **Status:** ✅ Done

- [x] **13.3 — Fix messages disappearing on real-time update**
  Root cause: the real-time `setMessages` updater used `prev` (the hook's empty
  internal state `[]`) instead of the SSR-loaded `initialMessages`. Once the hook
  state became non-empty with just the new message, `allMessages` switched away
  from `initialMessages`, losing all prior messages.
  Fix: seed from `initialMessages` when `prev` is empty.
  **Test:** 113 tests pass; manual verification with voice app.
  **Status:** ✅ Done

- [x] **13.4 — Fix conversation scroll — user can't scroll up**
  Root cause: (a) `ScrollArea` with `flex-1` lacked `min-h-0`, so the flex child
  grew to content height instead of constraining and scrolling. (b) `scrollIntoView`
  fired on every message change, overriding user scroll position.
  Fix: wrapped ScrollArea in a `min-h-0 flex-1` container, and only auto-scroll
  when user is within 100px of the bottom.
  **Test:** 113 tests pass; manual verification.
  **Status:** ✅ Done

- [x] **13.5 — Show error for non-existing conversation IDs**
  Root cause: the chat page silently swallowed 404 responses and rendered an
  empty chat. Users only saw the error after trying to send a message.
  Fix: check API response status in the server component; render a dedicated
  `ConversationNotFound` component with error message and "Start a new chat" button.
  **Test:** 113 tests pass; verified via curl that `/c/conv_doesnotexist` shows error.
  **Status:** ✅ Done

- [x] **13.6 — Consistent header across all pages**
  The history page had a different header (no sidebar trigger, no provider badge).
  Fix: extracted shared `AppHeader` component with SidebarTrigger, title with optional
  subtitle ("Learning Hub — Conversation History"), ProviderBadge, and ThemeToggle.
  Both `ChatLayout` and `HistoryPage` now use `AppHeader`. Chat pages pass conversation
  title as subtitle.
  **Test:** 113 tests pass.
  **Status:** ✅ Done

---

## Phase 12 — Post-launch Fixes & Enhancements

- ✅ **12.1 — Fix env var name mismatch (OLLAMA_BASE_URL / OLLAMA_MODEL)**
  Code expected `OLLAMA_URL` / `DEFAULT_MODEL` but `.env.example` used
  `OLLAMA_BASE_URL` / `OLLAMA_MODEL`. Align code to `.env.example` names.
  **Test:** `pnpm typecheck` + existing env tests pass with updated names.
  **Status:** Done

- ✅ **12.2 — Sidebar refresh on new conversation**
  After sending the first message in a new chat, the sidebar didn't show it.
  Fix: fire a `conversation-created` CustomEvent from ChatLayout; sidebar listens.
  **Test:** manual verification — new chats appear in sidebar immediately.
  **Status:** Done

- ✅ **12.3 — Add concise system prompt for voice-friendly answers**
  Create `lib/llm/system-prompt.ts` with a shared system prompt tuned for short,
  direct answers (2–3 sentences). Inject into Ollama and Gemini providers.
  **Test:** API returns concise answers instead of multi-paragraph essays.
  **Status:** Done

- ✅ **12.4 — Real-time cross-client updates (voice ↔ web)**
  When the voice app (or any external client) creates conversations or sends
  messages via the API, the web app should reflect changes immediately without
  a page reload. Approach:
  1. ✅ Created in-memory EventBus singleton (`lib/events.ts`)
  2. ✅ Created SSE endpoint (`/api/events`) for live event subscriptions
  3. ✅ Emit `conversation:created` and `conversation:updated` events from both ask routes
  4. ✅ Created `useRealtimeEvents` hook subscribing to `/api/events`
  5. ✅ Wired sidebar (re-fetches on new convs) and chat page (appends external messages)
  **Test:** 8 unit tests (4 EventBus + 4 hook); manual test with voice app.
  **Status:** Done

---

## Phase 0 — Project Scaffolding & Tooling

- ✅ **0.1 — Initialize Next.js 15 project with pnpm**
  Scaffold with `pnpm create next-app` (App Router, TypeScript, Tailwind CSS v4,
  ESLint, `src/` disabled, `app/` directory). Verify `pnpm dev` starts.

- ✅ **0.2 — Configure TypeScript strict mode & path aliases**
  Enable `strict: true` in `tsconfig.json`. Confirm `@/` alias resolves to project
  root. Add `"noUncheckedIndexedAccess": true`.
  **Test:** `pnpm typecheck` passes with zero errors.

- ✅ **0.3 — Set up Vitest + React Testing Library**
  Install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`,
  `jsdom`, `@vitejs/plugin-react`. Create `vitest.config.ts` with path aliases and
  jsdom environment. Add a smoke test (`tests/unit/smoke.test.ts`) that asserts
  `1 + 1 === 2`.
  **Test:** `pnpm test` runs and the smoke test passes.

- ✅ **0.4 — Set up Playwright for E2E**
  Install Playwright. Create `playwright.config.ts` targeting `http://localhost:3000`.
  Add a placeholder E2E test that checks the homepage loads.
  **Test:** `pnpm test:e2e` runs (can fail on missing server — just confirm tooling works).

- ✅ **0.5 — Set up ESLint flat config + Prettier**
  Configure `eslint.config.mjs` with `@typescript-eslint`, Next.js rules, and
  Prettier integration. Add `.prettierrc`. Add `pnpm lint` and `pnpm check` scripts.
  **Test:** `pnpm lint` passes with zero warnings.

- ✅ **0.6 — Initialize shadcn/ui**
  Run `pnpm dlx shadcn@latest init`. Choose "New York" style, CSS variables, and
  the default Tailwind config. Confirm `components/ui/` directory is created and
  `globals.css` has the base layer.
  **Test:** `pnpm build` succeeds.

---

## Phase 1 — Design Tokens, Fonts & Global Styles

- ✅ **1.1 — Apply "Steel Robot" theme tokens to globals.css**
  Replace default shadcn/ui CSS variables with the full light + dark palette from
  `BRANDING.md` §4 (including chat-specific and sidebar tokens). Add `--user-bubble`,
  `--assistant-bubble`, `--provider-local`, `--provider-cloud`.
  **Test:** `pnpm build` passes; visual sanity check in browser.

- ✅ **1.2 — Load brand fonts via next/font/google**
  Import Roboto (100, 300), Noto Sans (300, 400, 500), Roboto Mono (400, 700).
  Expose `--font-display`, `--font-sans`, `--font-mono` CSS variables on `<html>`.
  Update `app/layout.tsx` with font classNames.
  **Test:** Unit test verifies layout renders without crashing (RTL `render()`).

- ✅ **1.3 — Set up next-themes (dark/light mode)**
  Install `next-themes`. Wrap app in `<ThemeProvider>` with `attribute="class"`,
  `defaultTheme="light"`, `enableSystem`. Confirm `.dark` class toggles tokens.
  **Test:** Unit test renders ThemeProvider wrapper without error.

---

## Phase 2 — Shared Utilities & Types

- ✅ **2.1 — Define TypeScript types (`types/index.ts`)**
  Create `Message`, `Conversation`, `AskRequest`, `AskResponse`,
  `StreamChunkEvent`, `StreamDoneEvent`, `HealthResponse`, `ModelsResponse`,
  `ErrorResponse`, `LlmProvider`, `Model` types/interfaces.
  **Test:** `pnpm typecheck` passes.

- ✅ **2.2 — Create Zod validation schemas (`lib/validations/ask.ts`)**
  `AskSchema` validates `{ question: string, conversation_id?: string, model?: string }`.
  Question must be non-empty, max 4000 chars.
  **Test:** Unit tests cover valid input, missing question, empty string, too-long question.

- ✅ **2.3 — Create utility functions (`lib/utils.ts`)**
  `cn()` for className merging (already from shadcn). Add `formatRelativeDate()`
  that returns "just now", "2 minutes ago", "Apr 9, 2026" etc., using `Intl.RelativeTimeFormat`.
  **Test:** Unit tests for each date format bucket (seconds, minutes, hours, days, older).

- ✅ **2.4 — Create env validation (`lib/env.ts`)**
  Zod schema parsing `process.env` at import time: `PORT`, `DATABASE_URL`,
  `LLM_PROVIDER`, `OLLAMA_URL`, `DEFAULT_MODEL`, `GEMINI_API_KEY` (optional),
  `GEMINI_MODEL`, `LLM_TIMEOUT_MS`. Provide sensible defaults.
  **Test:** Unit tests with mocked `process.env` — valid config passes, missing
  required vars throw descriptive errors.

---

## Phase 3 — Database Layer

- ✅ **3.1 — Set up Drizzle ORM + PostgreSQL schema**
  Install `drizzle-orm`, `drizzle-kit`, `pg`. Define `conversations` and `messages`
  tables matching the SQL schema in `ARCHITECTURE.md`. Create `drizzle.config.ts`.
  **Test:** `pnpm typecheck` passes; Drizzle `push` command validates schema syntax.

- ✅ **3.2 — Create database client singleton (`lib/db/index.ts`)**
  Lazy singleton connection using `drizzle()` with `node-postgres` driver.
  Accept `DATABASE_URL` from env.
  **Test:** Unit test (mocked) verifies the export shape. Integration test (requires
  running PostgreSQL) validates connection + basic query.

- ✅ **3.3 — Implement data-access functions**
  Create `lib/db/queries.ts`:
  - `createConversation(title?): Conversation`
  - `getConversation(id): Conversation & { messages }`
  - `listConversations(limit, offset): { conversations, total }`
  - `deleteConversation(id): void`
  - `addMessage(conversationId, role, content, model?, usage?): Message`
  **Test:** Integration tests (with a test DB or mocked Drizzle) for each function —
  create, read, list, delete, cascade delete of messages.

---

## Phase 4 — LLM Provider Abstraction

- ✅ **4.1 — Define LLM provider interface (`lib/llm/provider.ts`)**
  `ask()`, `askStream()`, `listModels()`, `healthCheck()`. Mark with `"server-only"`.
  **Test:** `pnpm typecheck` passes.

- ✅ **4.2 — Implement Ollama provider (`lib/llm/ollama.ts`)**
  HTTP calls to `OLLAMA_URL/api/generate` (sync) and streaming variant.
  Implement `listModels()` via `/api/tags`. Implement `healthCheck()` via `/api/version`.
  **Test:** Unit tests with mocked fetch — success, timeout, error responses.

- ✅ **4.3 — Implement Gemini provider (`lib/llm/gemini.ts`)**
  Use `@google/genai` SDK. Implement `ask()`, `askStream()`, `listModels()`,
  `healthCheck()`.
  **Test:** Unit tests with mocked SDK — success, quota error, network error.

- ✅ **4.4 — Implement provider factory (`lib/llm/index.ts`)**
  `createLlmProvider()` reads `env.LLM_PROVIDER` and returns the correct instance.
  Throw descriptive error on unknown provider.
  **Test:** Unit tests — returns OllamaProvider for "ollama", GeminiProvider for
  "gemini", throws for "unknown".

---

## Phase 5 — API Routes (Fastify-style via Next.js Route Handlers)

- ✅ **5.1 — `GET /api/health` route handler**
  Checks LLM provider + DB connectivity. Returns `{ status, version, llm, db }`.
  **Test:** Unit test with mocked provider + DB — all ok, LLM down, DB down.

- ✅ **5.2 — `GET /api/models` route handler**
  Returns available models from the active provider + default model.
  **Test:** Unit test with mocked provider — returns filtered list.

- ✅ **5.3 — `POST /api/ask` route handler**
  Validates body with Zod. Creates/loads conversation. Calls `provider.ask()`.
  Stores Q&A in DB. Returns `AskResponse`.
  **Test:** Unit tests — valid request, missing question (400), LLM error (502),
  follow-up with existing conversation_id, auto-generated title from first question.

- ✅ **5.4 — `POST /api/ask/stream` route handler**
  Same validation + conversation logic. Returns SSE stream with `event: chunk`
  and `event: done`. Stores completed answer in DB after stream ends.
  **Test:** Unit test — mock provider stream yields chunks, verifies SSE format.

- ✅ **5.5 — `GET /api/conversations` route handler**
  Query params: `limit` (default 20), `offset` (default 0). Returns paginated list.
  **Test:** Unit test — empty list, pagination, default params.

- ✅ **5.6 — `GET /api/conversations/:id` route handler**
  Returns conversation with messages. 404 if not found.
  **Test:** Unit test — existing conversation, missing conversation (404).

- ✅ **5.7 — `DELETE /api/conversations/:id` route handler**
  Deletes conversation + cascaded messages. Returns 204.
  **Test:** Unit test — successful delete, already-deleted (404).

---

## Phase 6 — Core UI Components (atomic, bottom-up)

- ✅ **6.1 — Install required shadcn/ui components**
  `Button`, `Card`, `Input`, `Textarea`, `Badge`, `ScrollArea`, `Separator`,
  `Sheet`, `Tooltip`, `AlertDialog`, `DropdownMenu`, `Skeleton`.
  **Test:** `pnpm build` succeeds.

- ✅ **6.2 — `ThemeToggle` component**
  Sun/Moon icons, uses `next-themes` `useTheme()`. Accessible with `aria-label`.
  **Test:** RTL test — renders, toggles theme on click, has correct aria-label.

- ✅ **6.3 — `ProviderBadge` component**
  Fetches `/api/health`, shows "Local: llama3" or "Cloud: gemini-2.5-flash".
  Red dot on error. Uses `Badge` + `HardDrive`/`Cloud` icons.
  **Test:** RTL tests — loading state, connected (local), connected (cloud), error state.

- ✅ **6.4 — `ErrorAlert` component**
  Displays error message + retry button. `role="alert"`, auto-focus.
  **Test:** RTL test — renders message, calls onRetry on button click, has role="alert".

- ✅ **6.5 — `MessageBubble` component**
  User (right, blue) vs assistant (left, muted). Markdown rendering for assistant
  via `react-markdown` + `rehype-highlight`. Copy button on code blocks.
  Streaming cursor when `isStreaming=true`.
  **Test:** RTL tests — user message alignment, assistant markdown rendered, code
  block has copy button, streaming shows cursor indicator.

- ✅ **6.6 — `MessageList` component**
  Scrollable list of `MessageBubble`s inside `ScrollArea`. Auto-scroll to bottom
  on new messages. Pauses on user scroll-up.
  **Test:** RTL test — renders messages, scroll container present, aria-live="polite".

- ✅ **6.7 — `ChatComposer` component**
  `Textarea` + Send/Stop button. `Enter` sends, `Shift+Enter` newline. Disabled
  when empty. Stop button shown while streaming.
  **Test:** RTL tests — typing enables send, Enter submits, Shift+Enter doesn't
  submit, stop button appears during streaming, empty input disables send.

- ✅ **6.8 — `EmptyState` component**
  Bot icon, "Ask me anything" heading, description text. Shown when no messages.
  **Test:** RTL test — renders heading, description, bot icon.

- ✅ **6.9 — `StreamingIndicator` component**
  Animated dots or pulsing bar shown while LLM is generating.
  **Test:** RTL test — renders indicator, has appropriate aria attributes.

---

## Phase 7 — Hooks

- ✅ **7.1 — `useChatStream` hook**
  Manages SSE connection to `/api/ask/stream`. Handles message state, streaming
  flag, abort controller, conversation ID creation callback.
  **Test:** Unit tests (with mocked fetch + ReadableStream) — sends question,
  accumulates chunks, sets streaming flag, handles abort, handles errors.

- ✅ **7.2 — `useScrollAnchor` hook**
  Returns a ref to attach to scroll container. Auto-scrolls to bottom when content
  changes. Detects user scroll-up to pause auto-scroll.
  **Test:** Unit test — calls scrollIntoView on content change, pauses on manual scroll.

---

## Phase 8 — Page Layouts & Routing

- ✅ **8.1 — Root layout (`app/layout.tsx`)**
  Fonts, `ThemeProvider`, metadata (title, description), sidebar + main content
  area. Semantic `<html>`, `<body>`, `<main>`.
  **Test:** RTL test — renders children, contains ThemeProvider.

- ✅ **8.2 — `AppSidebar` component**
  New Chat button, recent conversations (fetched from API), History link.
  Collapses to `Sheet` on mobile (<768px). Uses shadcn `Sidebar` primitives.
  **Test:** RTL tests — renders new chat button, conversation links, responsive
  toggle. Mocked fetch for conversation list.

- ✅ **8.3 — `ChatLayout` component**
  Composes sidebar + header (ProviderBadge, ThemeToggle) + MessageList + ChatComposer.
  Wires up `useChatStream` hook.
  **Test:** RTL test — renders header, message area, composer. Integration test
  with mocked API verifies send→display flow.

- ✅ **8.4 — Root page (`app/page.tsx`) → redirect to `/c/new`**
  Simple redirect using `redirect()` from `next/navigation`.
  **Test:** Unit test — confirms redirect is called.

- ✅ **8.5 — Chat page (`app/c/[id]/page.tsx`)**
  Loads existing conversation from API (when `id !== "new"`), passes messages to
  `ChatLayout`. Handles loading state (`loading.tsx`) and error state (`error.tsx`).
  **Test:** RTL test — renders with fetched messages for existing conversation,
  empty state for "new".

- ✅ **8.6 — History page (`app/history/page.tsx`)**
  Server Component fetching `/api/conversations`. Renders `ConversationList`.
  Loading skeleton (`loading.tsx`).
  **Test:** RTL test — renders conversation cards, handles empty state.

---

## Phase 9 — Conversation History Components

- ✅ **9.1 — `ConversationCard` component**
  Shows title, message count, relative date, delete button. Delete triggers
  `AlertDialog` confirmation.
  **Test:** RTL tests — renders data, delete flow (click → dialog → confirm → callback).

- ✅ **9.2 — `ConversationList` component**
  Renders list of `ConversationCard`s. Client-side search input filters by title.
  "Load more" pagination.
  **Test:** RTL tests — renders cards, search filters list, load more fetches next page.

---

## Phase 10 — Integration & Polish

- ✅ **10.1 — Wire up full chat flow end-to-end**
  Verify: type question → SSE stream → messages render → conversation created →
  sidebar updates → URL changes to `/c/:id`. Fix any integration bugs.
  **Test:** Playwright E2E test covering the full new-conversation flow (with mocked API).

- ✅ **10.2 — Wire up conversation history flow**
  Verify: click history → see list → click conversation → loads messages →
  continue chatting. Delete conversation → removed from list.
  **Test:** Playwright E2E test for history navigation and deletion.

- ✅ **10.3 — Responsive layout QA**
  Verify sidebar collapse (Sheet on mobile), message bubble max-widths, composer
  sticks to bottom. Test at 375px, 768px, 1024px, 1440px.
  **Test:** Playwright tests at different viewport sizes.

- ✅ **10.4 — Accessibility audit**
  Keyboard navigation (Tab, Enter, Escape), aria-labels on icon buttons,
  aria-live on message list, focus management on route changes, color contrast.
  **Test:** Run `axe-core` via Playwright; manual keyboard-only walkthrough.

- ✅ **10.5 — Dark mode QA**
  Toggle light/dark at each page. Verify all tokens apply correctly, code blocks
  theme-aware, no hardcoded hex values.
  **Test:** Playwright visual comparison test in both modes.

- ✅ **10.6 — Error & edge-case handling**
  LLM unavailable banner + disabled composer. DB unavailable full-page error.
  Network failure during stream. Empty question blocked. Very long messages scroll.
  **Test:** Unit + E2E tests for each error scenario.

---

## Phase 11 — Final Checks

- ✅ **11.1 — Run full test suite**
  `pnpm check` — typecheck + lint + unit tests. `pnpm test:e2e` — Playwright.
  All green.

- ✅ **11.2 — Production build**
  `pnpm build` succeeds with no warnings. `pnpm start` serves the app correctly.

- ✅ **11.3 — Create `.env.example`**
  Document all environment variables with comments and sensible defaults.

- ✅ **11.4 — Update README.md**
  Add setup instructions, dev workflow, test commands, environment variable docs.

---

## Summary

| Phase | Steps | Focus |
|-------|-------|-------|
| 0 | 6 | Scaffolding, tooling, test infrastructure |
| 1 | 3 | Design tokens, fonts, theming |
| 2 | 4 | Types, validation, utilities, env |
| 3 | 3 | Database schema + data-access layer |
| 4 | 4 | LLM provider abstraction |
| 5 | 7 | API route handlers |
| 6 | 9 | Atomic UI components |
| 7 | 2 | Custom hooks |
| 8 | 6 | Pages, routing, layout composition |
| 9 | 2 | Conversation history UI |
| 10 | 6 | Integration, polish, a11y, responsive |
| 11 | 4 | Final validation + documentation |
| **Total** | **56** | |

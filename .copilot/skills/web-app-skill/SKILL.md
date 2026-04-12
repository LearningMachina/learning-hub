---
name: modern-web-dev
description: >
  Expert guidance for building modern web applications with Node.js (v24), React, Next.js 16 (App Router),
  shadcn/ui (Base UI), Tailwind CSS v4, Drizzle ORM, TypeScript, and best practices for UI/UX, clean code,
  and testing. Use this skill when the user asks to create, scaffold, refactor, review, or test web
  applications or components using this stack. Also activates for tasks involving routing, data fetching,
  server components, API routes, forms, state management, SSE streaming, real-time updates, accessibility,
  performance, or test coverage in a TypeScript/Next.js project.
license: MIT
---

# Modern Web App Development Skill

This skill guides expert-level development of production-grade web applications using **Node.js v24**, **React 19**, **Next.js 16 (App Router)**, **shadcn/ui**, **TypeScript**, and modern testing practices. Every output should be clean, accessible, performant, and visually refined.

---

## Stack Reference

| Layer | Tool | Notes |
|---|---|---|
| Runtime | Node.js v24 | Use native `fetch`, `--env-file`, `crypto`, `test` runner |
| Package Manager | pnpm (preferred) or yarn | Workspace-aware, fast installs |
| Framework | Next.js 16 (App Router) | RSC-first; use `app/` directory. `params` are `Promise<>` — must be `await`ed |
| UI Library | React 19 | Server + Client components; use `use()` hook |
| Component Primitives | shadcn/ui | **Base UI** primitives (not Radix); `asChild` is gone → use `render` prop or direct styling |
| Styling | Tailwind CSS v4 | CSS-first config (`@theme inline`, `@custom-variant`); no `tailwind.config.js` |
| Language | TypeScript 5.x | `strict: true`; no `any`; infer where safe |
| ORM | Drizzle ORM + PostgreSQL | Returns `null` (not `undefined`) for nullable columns; cast roles manually |
| Testing | Vitest + React Testing Library + Playwright | Unit, integration, E2E |
| Linting | ESLint (flat config) + Prettier | `@typescript-eslint`, `eslint-plugin-react-hooks` |

---

## Recommended Scripts

Prefer a small, predictable script surface so contributors and agents can validate changes the same way every time:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "format": "prettier . --write",
    "format:check": "prettier . --check",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "check": "pnpm typecheck && pnpm lint && pnpm test",
    "ci": "pnpm check && pnpm test:e2e"
  }
}
```

**Default command expectations:**
- Use `pnpm check` before handoff for normal code changes
- Use `pnpm ci` when the task affects critical user flows and warrants E2E validation
- Use `pnpm format` only when the repository already standardizes on Prettier

---

## Project Structure

Always scaffold with the following conventions:

```
app/
  (auth)/               # Route groups for layout isolation
  (dashboard)/
  api/                  # API route handlers (route.ts)
  layout.tsx            # Root layout — fonts, providers, metadata
  page.tsx
components/
  ui/                   # shadcn/ui generated components — prefer wrappers/theme overrides first
  shared/               # Reusable app components (forms, nav, cards)
  features/             # Feature-scoped components (co-located with logic)
lib/
  actions/              # Server Actions (use server directive)
  db/                   # Database client & schema (Drizzle / Prisma)
  validations/          # Zod schemas — single source of truth for types
  utils.ts              # cn(), formatDate(), etc.
hooks/                  # Custom React hooks (client-only)
types/                  # Shared TypeScript types & interfaces
public/                 # Static assets
tests/
  unit/
  integration/
  e2e/                  # Playwright specs
```

---

## Runtime Boundaries

- Put secrets, database access, and privileged logic in server-only modules
- Use `import "server-only"` for modules that must never be imported by Client Components
- Only expose browser-safe values with the `NEXT_PUBLIC_` prefix
- Validate required environment variables at startup with Zod or an equivalent schema
- Prefer keeping auth/session reads on the server and passing the minimal derived data to clients

```ts
// lib/env.ts
import "server-only"
import { z } from "zod"

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
})

export const env = EnvSchema.parse(process.env)
```

---

## TypeScript Conventions

**Always use strict mode.** Every file should be free of `any`, `@ts-ignore`, or `as unknown`.

```ts
// ✅ Good — infer return type from Zod schema
import { z } from "zod"

const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(["admin", "member", "guest"]),
})

export type User = z.infer<typeof UserSchema>

// ✅ Good — explicit props interface, not inline
interface UserCardProps {
  user: User
  onSelect?: (id: string) => void
}

export function UserCard({ user, onSelect }: UserCardProps) { … }

// ❌ Bad
export function UserCard({ user, onSelect }: any) { … }
```

**Naming conventions:**
- `PascalCase` for components, types, interfaces, classes
- `camelCase` for variables, functions, hooks
- `SCREAMING_SNAKE_CASE` for constants and env vars
- `kebab-case` for file names (`user-card.tsx`, not `UserCard.tsx`)
- Prefix hooks with `use` (`useAuth`, `useCartItems`)
- Prefix server actions with a verb (`createUser`, `deletePost`)

---

## Next.js App Router Patterns

### Rendering & Data Flow Decision Guide

Use the simplest option that matches the request:

| Need | Preferred primitive | Why |
|---|---|---|
| Read data for a page or layout | Server Component | Keeps secrets on the server, removes client waterfalls |
| Handle a form or UI mutation | Server Action | Co-locates mutation logic with revalidation |
| Expose a public API, webhook, or third-party callback | Route Handler (`app/api/**/route.ts`) | HTTP boundary with explicit request/response semantics |
| Keep live client state in sync after mount | Client fetch + cache library | Fits polling, optimistic updates, subscriptions |
| Share filter/sort/pagination state in the URL | Search params | Deep-linkable and back/forward friendly |

### Server vs. Client Components

Default to **Server Components**. Add `"use client"` only when you need:
- Browser APIs (`window`, `document`, `localStorage`)
- React hooks (`useState`, `useEffect`, `useContext`)
- Event listeners or interactivity

```tsx
// app/dashboard/page.tsx — Server Component (default)
import { UserList } from "@/components/features/user-list"
import { getUsers } from "@/lib/actions/users"

export default async function DashboardPage() {
  const users = await getUsers() // direct DB/API call — no useEffect needed
  return <UserList users={users} />
}
```

```tsx
// components/features/user-list.tsx — Client Component
"use client"
import { useState } from "react"
import type { User } from "@/types"

interface UserListProps {
  users: User[]
}

export function UserList({ users }: UserListProps) {
  const [selected, setSelected] = useState<string | null>(null)
  // ...
}
```

### Server Actions

Use Server Actions for mutations. Validate with Zod before any DB call.

```ts
// lib/actions/users.ts
"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/lib/db"

const CreateUserSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
})

export async function createUser(formData: FormData) {
  const parsed = CreateUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
  })

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  await db.user.create({ data: parsed.data })
  revalidatePath("/dashboard/users")
}
```

### Route Handlers

Use Route Handlers when the consumer is HTTP itself rather than a React tree:
- Webhooks
- Third-party callbacks
- Public or versioned APIs
- File uploads/downloads

Keep business logic in shared server modules so Route Handlers and Server Actions do not duplicate it.

### Metadata & SEO

Always define metadata for pages. **Next.js 16:** `params` is a `Promise` — `await` it.

```ts
// app/blog/[slug]/page.tsx
import type { Metadata } from "next"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { images: [{ url: post.coverImage }] },
  }
}
```

---

## shadcn/ui Guidelines

Install components with the CLI — never hand-write them:

```bash
pnpm dlx shadcn@latest add button card form input dialog table
```

Generated shadcn/ui files are **application-owned source**. Prefer theme tokens, composition, and wrappers first; edit `components/ui/*` directly only when the change is deliberate and shared across the app.

**⚠️ Base UI, not Radix:** shadcn/ui now uses **Base UI** primitives. The `asChild` prop is gone — use `render` prop or direct styling on triggers instead. Example migration:

```tsx
// ❌ Old (Radix / asChild)
<DialogTrigger asChild>
  <Button>Open</Button>
</DialogTrigger>

// ✅ New (Base UI / render prop)
<DialogTrigger render={<Button />}>Open</DialogTrigger>
```

**Theme with CSS variables** in `app/globals.css` using the shadcn/ui theme system. Never override component internals with ad-hoc Tailwind classes when a token, variant, or wrapper would solve it cleanly.

```css
/* app/globals.css — Tailwind v4 CSS-first config */
@theme inline {
  /* shadcn/ui tokens — no tailwind.config.js needed */
}

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --radius: 0.5rem;
    /* ... full token set */
  }
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
  }
}
```

**Tailwind CSS v4 note:** Use `@theme inline` and `@custom-variant` in CSS instead of `tailwind.config.js`. Plugins like `@tailwindcss/typography` are added via `@plugin "@tailwindcss/typography"` in `globals.css`.

**Always** use the `cn()` utility from `lib/utils.ts` for conditional classes:

```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

## UI/UX Best Practices

### Accessibility (a11y) — Non-Negotiable

- All interactive elements must be keyboard-navigable and have `aria-label` or visible text
- Use semantic HTML: `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<header>`, `<footer>`
- Color contrast must meet WCAG 2.1 AA (4.5:1 for text, 3:1 for UI)
- Provide `alt` text for all images (`alt=""` for decorative images)
- Use `role` and `aria-*` attributes only when semantic HTML isn't sufficient
- Focus indicators must be visible — never `outline: none` without a custom replacement

```tsx
// ✅ Accessible icon button
<Button variant="ghost" size="icon" aria-label="Close dialog">
  <X className="h-4 w-4" aria-hidden="true" />
</Button>
```

### Loading & Error States

Every async operation needs three states: loading, error, success.

```tsx
// Use React Suspense + error boundaries in App Router
// app/dashboard/loading.tsx — auto Suspense fallback
export default function Loading() {
  return <DashboardSkeleton />
}

// app/dashboard/error.tsx — auto error boundary
"use client"
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <p>Something went wrong: {error.message}</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  )
}
```

### Forms

Use React Hook Form + Zod + shadcn/ui Form components:

```tsx
"use client"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({
  email: z.string().email("Please enter a valid email"),
})

type FormValues = z.infer<typeof schema>

export function SignInForm() {
  const form = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    await signIn(values)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="you@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </Form>
  )
}
```

### State Management Rules

Choose state based on ownership, not convenience:

| State kind | Default home | Notes |
|---|---|---|
| Ephemeral UI state | `useState` / `useReducer` | Dialog open state, tabs, local form UI |
| Server data | Server Components | Fetch on the server by default |
| Shareable URL state | `searchParams` | Filters, sort, pagination, step flows |
| Client-side async cache | TanStack Query or SWR | Only when data must refresh after hydration |
| Cross-app client state | Dedicated store only if necessary | Use Zustand or Context sparingly; avoid globalizing local state |

Avoid copying server data into client state unless the user can edit it locally before submit.

---

## Brand Guidelines & Consistent Theming

### Design Token System

Define your brand tokens once in `app/globals.css` using CSS custom properties. All components must reference tokens, never hardcoded hex values.

```css
:root {
  /* Brand palette */
  --brand-50:  #eff6ff;
  --brand-100: #dbeafe;
  --brand-500: #3b82f6;
  --brand-600: #2563eb;
  --brand-700: #1d4ed8;
  --brand-900: #1e3a8a;

  /* Semantic tokens (map brand → intent) */
  --color-primary:          var(--brand-600);
  --color-primary-hover:    var(--brand-700);
  --color-primary-subtle:   var(--brand-50);
  --color-text-primary:     #111827;  /* gray-900 */
  --color-text-secondary:   #6b7280;  /* gray-500 */
  --color-text-disabled:    #d1d5db;  /* gray-300 */
  --color-surface:          #ffffff;
  --color-surface-subtle:   #f9fafb;  /* gray-50 */
  --color-border:           #e5e7eb;  /* gray-200 */

  /* Typography scale */
  --font-sans:   "Geist", system-ui, sans-serif;
  --font-mono:   "Geist Mono", "JetBrains Mono", monospace;

  /* Spacing scale */
  --space-xs:  0.25rem;   /* 4px */
  --space-sm:  0.5rem;    /* 8px */
  --space-md:  1rem;      /* 16px */
  --space-lg:  1.5rem;    /* 24px */
  --space-xl:  2rem;      /* 32px */
  --space-2xl: 3rem;      /* 48px */

  /* Motion */
  --duration-fast:   100ms;
  --duration-base:   200ms;
  --duration-slow:   400ms;
  --ease-default:    cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring:     cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Elevation / shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);

  /* Border radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;
}

.dark {
  --color-primary:         var(--brand-500);
  --color-primary-hover:   var(--brand-600);
  --color-primary-subtle:  var(--brand-900);
  --color-text-primary:    #f9fafb;
  --color-text-secondary:  #9ca3af;
  --color-surface:         #111827;
  --color-surface-subtle:  #1f2937;
  --color-border:          #374151;
}
```

### Typography

Define font loading in `app/layout.tsx` with `next/font`:

```tsx
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
```

Use a consistent type scale. Map to Tailwind classes:

| Role | Class | Size |
|---|---|---|
| Display | `text-4xl font-bold tracking-tight` | 36px |
| Heading 1 | `text-3xl font-semibold` | 30px |
| Heading 2 | `text-2xl font-semibold` | 24px |
| Heading 3 | `text-xl font-semibold` | 20px |
| Body | `text-base font-normal` | 16px |
| Small / Meta | `text-sm text-muted-foreground` | 14px |
| Code | `font-mono text-sm` | 14px |

### Visual Consistency Rules

- **Spacing**: Use multiples of 4px (Tailwind's default scale). Prefer `gap-*`, `space-y-*`, `p-*` over custom margins.
- **Borders**: Use `border-border` (shadcn token) for all dividers and inputs — never `border-gray-200` directly.
- **Rounded corners**: Pick one radius for a component family and stick to it. Cards → `rounded-lg`, inputs → `rounded-md`, badges/tags → `rounded-full`.
- **Icons**: Use **Lucide React** exclusively. Always pair icons with visible text or `aria-label`. Icon size: `h-4 w-4` for inline, `h-5 w-5` for standalone.
- **Dark mode**: Support it from day one using `class` strategy. Wrap the app with a `ThemeProvider` from `next-themes`.

---

## Testing Strategy

### Layer 1 — Unit Tests (Vitest)

Test pure functions, hooks, and utilities in isolation.

```ts
// tests/unit/lib/utils.test.ts
import { describe, it, expect } from "vitest"
import { formatCurrency, slugify } from "@/lib/utils"

describe("formatCurrency", () => {
  it("formats USD amounts with symbol", () => {
    expect(formatCurrency(1234.5, "USD")).toBe("$1,234.50")
  })
  it("handles zero", () => {
    expect(formatCurrency(0, "USD")).toBe("$0.00")
  })
})
```

### Layer 2 — Component Tests (Vitest + React Testing Library)

Test components from the **user's perspective** — behaviour, not implementation.

```tsx
// tests/integration/components/sign-in-form.test.tsx
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import { SignInForm } from "@/components/features/sign-in-form"

describe("SignInForm", () => {
  it("shows validation error for invalid email", async () => {
    render(<SignInForm />)
    await userEvent.type(screen.getByLabelText(/email/i), "not-an-email")
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }))
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
  })

  it("calls onSubmit with valid data", async () => {
    const onSubmit = vi.fn()
    render(<SignInForm onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com")
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: "user@example.com" }))
  })
})
```

**RTL query priority** (highest → lowest confidence):
1. `getByRole` — always prefer (reflects accessibility tree)
2. `getByLabelText` — for form inputs
3. `getByPlaceholderText` — fallback for inputs
4. `getByText` — for visible text
5. `getByTestId` — last resort only; use `data-testid` sparingly

**Component test defaults:**
- Mock network boundaries, not internal helpers, unless the helper is the real boundary
- Prefer rendering the public component API over testing private child implementation details
- Name tests after behaviour (`submits valid credentials`, `shows empty state`, `disables submit while pending`)

### Layer 3 — E2E Tests (Playwright)

Test critical user flows in a real browser.

```ts
// tests/e2e/auth.spec.ts
import { test, expect } from "@playwright/test"

test.describe("Authentication", () => {
  test("user can sign in and reach dashboard", async ({ page }) => {
    await page.goto("/sign-in")
    await page.getByLabel("Email").fill("test@example.com")
    await page.getByLabel("Password").fill("password123")
    await page.getByRole("button", { name: "Sign in" }).click()
    await expect(page).toHaveURL("/dashboard")
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
  })
})
```

**E2E scope defaults:**
- Cover one happy path per critical journey first
- Add failure-path E2E only for flows where client/server coordination is easy to regress
- Do not use E2E for permutations better covered by unit or component tests

### Test Configuration

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import tsconfigPaths from "vite-tsconfig-paths"

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    globals: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      thresholds: { lines: 80, functions: 80, branches: 75 },
    },
  },
})
```

```ts
// tests/setup.ts
import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"
afterEach(cleanup)
```

---

## Performance Patterns

- **Images**: Always use `next/image`. Set explicit `width`/`height` or fill with a sized container to avoid CLS.
- **Fonts**: Use `next/font` with `display: "swap"`. Preload critical fonts.
- **Data Fetching**: Fetch at the server component level. Use `React.cache()` for deduplication. Use `unstable_cache` / `fetch` `revalidate` options for ISR.
- **Code Splitting**: Dynamic import heavy components: `const Chart = dynamic(() => import("./chart"), { ssr: false })`.
- **Bundle**: Run `next build` and inspect `Route (app)` output. Aim for < 100 kB first-load JS per route.
- **Web Vitals targets**: LCP < 2.5s, CLS < 0.1, INP < 200ms.

---

## Node.js v24 Specifics

Take advantage of modern Node.js features — no polyfills needed:

```ts
// Native fetch (no node-fetch)
const res = await fetch("https://api.example.com/data")
const data = await res.json()

// Environment variables without dotenv
// Run: node --env-file=.env server.js
// or set in next.config.ts — Next.js loads .env automatically

// Native test runner (for non-React utilities)
import { describe, it } from "node:test"
import assert from "node:assert/strict"

// Web Crypto API
const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hello"))

// Streams with Web Streams API
const readable = new ReadableStream({ … })
```

---

## Code Quality Checklist

Before considering any code complete, verify:

- [ ] All TypeScript errors resolved — `pnpm typecheck` passes
- [ ] ESLint passes — `pnpm lint` with zero warnings
- [ ] All new logic has unit tests; coverage thresholds met
- [ ] Accessibility: keyboard nav works, contrast checked, ARIA correct
- [ ] Loading, error, and empty states all handled
- [ ] No hardcoded strings for user-facing copy (use constants or i18n)
- [ ] No `console.log` left in production code
- [ ] Server Actions validate input with Zod before touching the database
- [ ] Route Handlers are used only when an HTTP boundary is actually needed
- [ ] Env usage is server-safe; only browser-safe values use `NEXT_PUBLIC_*`
- [ ] Images use `next/image`; fonts use `next/font`
- [ ] Dark mode works correctly
- [ ] New components documented with a brief JSDoc comment if non-obvious
- [ ] `pnpm build` succeeds with no errors
- [ ] `pnpm check` succeeds before handoff

---

## Common Pitfalls to Avoid

| ❌ Avoid | ✅ Do Instead |
|---|---|
| `useState` for server data | Fetch in Server Components |
| `useEffect` for data fetching | Server Components or SWR/React Query |
| `any` TypeScript type | Explicit types or `unknown` + narrowing |
| Direct DOM manipulation | React state / refs |
| Inline styles | Tailwind classes + CSS variables |
| `<img>` tags | `next/image` |
| Hardcoded colors | CSS token variables |
| `process.env` in client components | `NEXT_PUBLIC_` prefix or server-only env |
| Mutation in render | Server Actions or event handlers |
| `getByTestId` as first query | `getByRole` / `getByLabelText` |

---

## Proven Patterns (from production experience)

Patterns that solved real bugs and architectural issues in this project.

### Markdown Rendering with Typography Plugin

The `prose` classes from Tailwind require `@tailwindcss/typography`. Without it,
Tailwind's preflight resets `list-style: none` and numbered/bullet lists render
without markers.

```css
/* globals.css — Tailwind v4 plugin syntax */
@plugin "@tailwindcss/typography";
```

```tsx
// Message bubble with proper markdown
<div className="prose prose-sm dark:prose-invert max-w-none">
  <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
    {message.content}
  </ReactMarkdown>
</div>
```

### Streaming Loading State

Never show an empty bubble while waiting for LLM/API streaming. Show a spinner
with descriptive text. Wire the `streamingMessageId` through the component tree
so the correct bubble knows it's in a loading state.

```tsx
{isWaiting ? (
  <div className="flex items-center gap-2 text-muted-foreground" role="status">
    <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
    <span className="text-sm">Thinking…</span>
  </div>
) : ( /* message content */ )}
```

### SSE Streaming with ReadableStream

Pattern for streaming Server-Sent Events from Next.js route handlers:

```ts
const encoder = new TextEncoder()
const readable = new ReadableStream({
  async start(controller) {
    for await (const chunk of stream) {
      controller.enqueue(
        encoder.encode(`event: chunk\ndata: ${JSON.stringify({ text: chunk })}\n\n`)
      )
    }
    controller.enqueue(
      encoder.encode(`event: done\ndata: ${JSON.stringify({ id })}\n\n`)
    )
    controller.close()
  },
})

return new Response(readable, {
  headers: {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  },
})
```

### Real-time State: SSR + Client Merge

When merging SSR-loaded data with client-side real-time updates, the client
state starts empty (`[]`). If you blindly use `prev` in `setMessages`, it
replaces the SSR-loaded data with just the new message.

```ts
// ❌ Bug: loses SSR-loaded messages when first real-time event arrives
setMessages((prev) => [...prev, newMsg])

// ✅ Fix: seed from initialMessages when client state is empty
setMessages((prev) => {
  const base = prev.length > 0 ? prev : initialMessages
  return [...base, newMsg]
})
```

### Scroll Behaviour in Flex Layouts

`ScrollArea` (or any scrollable container) inside a flex column needs `min-h-0`
to actually constrain its height. Without it, the container grows to content
size and never scrolls. Only auto-scroll when the user is near the bottom.

```tsx
<div className="flex flex-col h-full">
  <header>…</header>
  {/* min-h-0 is critical here */}
  <div className="flex-1 min-h-0">
    <ScrollArea className="h-full">
      {messages.map(m => <MessageBubble key={m.id} message={m} />)}
      <div ref={scrollAnchorRef} />
    </ScrollArea>
  </div>
  <ChatComposer />
</div>
```

### Consistent Shared Layout Components

Extract shared layout elements (header, sidebar trigger, badges) into a single
component used by all pages. Avoids inconsistent UX across routes.

```tsx
// components/shared/app-header.tsx — used by ChatLayout AND HistoryPage
export function AppHeader({ subtitle }: { subtitle?: string }) {
  return (
    <header className="flex items-center gap-3 border-b px-4 py-2">
      <SidebarTrigger />
      <h1>Learning Hub{subtitle ? ` — ${subtitle}` : ""}</h1>
      <div className="ml-auto flex items-center gap-2">
        <ProviderBadge />
        <ThemeToggle />
      </div>
    </header>
  )
}
```

### Error States for Invalid Resource IDs

Always check API response status on the server component before rendering.
Show a dedicated error component with a clear CTA — never render an empty shell.

```tsx
// app/c/[id]/page.tsx
const res = await fetch(`/api/conversations/${id}`)
if (!res.ok) {
  return <ConversationNotFound />  // clear message + "Start new chat" button
}
```

### In-Memory EventBus for Cross-Client Real-Time

Pattern for real-time sync between clients (e.g., voice app creates a message →
web UI updates). Works for single-instance deployments.

```ts
// lib/events.ts — server-side pub/sub
type Listener = (event: AppEvent) => void
class EventBus {
  private listeners = new Set<Listener>()
  subscribe(fn: Listener) { this.listeners.add(fn); return () => this.listeners.delete(fn) }
  emit(event: AppEvent) { for (const fn of this.listeners) fn(event) }
}
export const eventBus = new EventBus()
```

**Scaling note:** For multi-instance deployments, replace with PostgreSQL
`LISTEN/NOTIFY` or Redis Pub/Sub. Keep the `EventBus` interface so the switch
is an adapter change, not a rewrite.

---

## Known Gotchas & Workarounds

Hard-won lessons from production development in this stack.

### Next.js 16: `params` is a Promise

In Next.js 16+, route handler and page `params` are `Promise<{ key: string }>`
and must be `await`ed. Forgetting this causes type errors or runtime crashes.

```ts
// ✅ Next.js 16 — await params
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  // ...
}

// ❌ Next.js 15 style — breaks in 16
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params  // TypeError: params.then is not a function... or similar
}
```

### Drizzle ORM: `null` vs `undefined`

Drizzle returns `null` for nullable columns, never `undefined`. And `text`
columns with CHECK constraints return `string`, not a union. Manual casts needed:

```ts
// Cast role from generic string to union type
role: m.role as "user" | "assistant"

// Convert null to undefined for optional fields
model: m.model ?? undefined
```

### Vitest: `vi.doMock` Unreliable with ESM

`vi.doMock` doesn't work reliably with already-cached ESM modules. Use
top-level `vi.mock()` + dynamic `import()`:

```ts
// ✅ Reliable: top-level mock + dynamic import
vi.mock("@/lib/db/queries", () => ({
  getConversation: vi.fn().mockResolvedValue({ id: "conv_1", messages: [] }),
}))
const { POST } = await import("@/app/api/ask/route")

// ❌ Unreliable: vi.doMock inside test
it("should work", async () => {
  vi.doMock("@/lib/db/queries", () => ({ ... }))  // may use cached module
})
```

### next-themes + jsdom: matchMedia Mock

`next-themes` reads `window.matchMedia`, which doesn't exist in jsdom. Add a
global mock in the test setup file:

```ts
// tests/setup.ts
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})
```

### Integration Tests: Use `fileParallelism: false`

Integration tests that share a database or external service must not run in
parallel. One Vitest config flag solves all race conditions:

```ts
// vitest.config.ts
export default defineConfig({
  test: {
    fileParallelism: false,  // prevents cross-file test interference
  },
})
```

### Tailwind CSS v4: CSS-First Configuration

Tailwind v4 uses CSS-based config — no `tailwind.config.js`. Translate all
config from v3 syntax to CSS custom properties:

```css
/* globals.css — v4 style */
@import "tailwindcss";
@plugin "@tailwindcss/typography";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-user-bubble: var(--user-bubble);
  --color-assistant-bubble: var(--assistant-bubble);
}
```

### Streaming Abort: Server-Side Cleanup

When a user navigates away mid-stream, the `AbortController` fires client-side
but the server's `ReadableStream` may keep running until the LLM finishes.
Check for client disconnect in the stream:

```ts
const readable = new ReadableStream({
  async start(controller) {
    try {
      for await (const chunk of llmStream) {
        controller.enqueue(encoder.encode(formatSSE(chunk)))
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        // Client disconnected — clean up gracefully
        return
      }
      throw err
    }
  },
  cancel() {
    // Called when the client closes the connection
    llmStream.return?.()
  },
})
```

---

## Environment Safety Rules

When the user says **"do not test"**, **"do not run"**, or **"don't execute"** a
project or app, this means **zero execution** in that project's environment:

| ❌ Forbidden | ✅ Allowed |
|---|---|
| Running tests (`pytest`, `vitest`, etc.) | Writing test files |
| Importing or executing code (`python -c …`) | Reading/editing source files |
| Installing packages (`pip install`, `npm i`) | Adding entries to `requirements.txt` / `package.json` |
| Activating or recreating a venv | Reviewing existing venv config |
| Running the app in any mode | Writing code that will be run later by the user |
| Launching sub-agents that do any of the above | Launching sub-agents that only write files |

**Why:** Some projects have host-mounted environments (venvs, node_modules)
whose paths, symlinks, and installed packages are tied to the host OS. Running
anything inside the container overwrites or corrupts them.

**Rule for sub-agents:** When delegating to a sub-agent, explicitly include the
restriction: *"Do NOT run, test, install, or execute anything in `<project>/`.
Write files only."* Never assume a sub-agent will infer this from context.

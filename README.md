# LearningMachina — Learning Hub

AI-powered Q&A chat for the LearningMachina educational platform. Built with **Next.js 16**, **React 19**, **shadcn/ui**, **Drizzle ORM**, and **PostgreSQL**.

## About

Learning Hub is the core service of the LearningMachina educational platform. It provides an AI-powered question-and-answer experience for students through two channels:

- **Web chat** — a browser-based interface where students type questions and receive streamed answers in real time.
- **Voice** — a companion [voice](https://github.com/LearningMachina/voice) app that converts speech to text, sends it to Learning Hub, and speaks the response back.

Both channels hit the same REST API, so the backend is completely client-agnostic.

## Quick Start

```bash
# Install dependencies
pnpm install

# Copy environment config
cp .env.example .env.local

# Push database schema
pnpm drizzle-kit push

# Start development server
pnpm dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm test` | Run unit + integration tests |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm lint` | ESLint |
| `pnpm check` | typecheck + lint + test |

## Stack

- **Runtime**: Node.js 24+
- **Framework**: Next.js 16 (App Router)
- **UI**: React 19 + shadcn/ui + Tailwind CSS v4
- **Database**: PostgreSQL + Drizzle ORM
- **LLM Providers**: Ollama (local) / Google Gemini (cloud)
- **Testing**: Vitest + React Testing Library

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the system design, API reference, database schema, and configuration details.

See [BRANDING.md](BRANDING.md) for the "Steel Robot" design system, color tokens, and typography.

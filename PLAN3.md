# LearningMachina — Course Integration & RAG

Feature plan for integrating the `courses/` curriculum into the learning hub
so the LLM can retrieve relevant lesson material when answering student
questions, and students can browse the curriculum alongside the chat.

**Problem statement:**
The LLM (llama3.2 3B via Ollama) answers from general knowledge only. It has
no access to the LearningMachina curriculum — the 103 markdown lessons across
6 stages and 3 languages. When a student asks "How do I control a motor with
PWM?", the LLM gives a generic answer instead of referencing the specific
lesson content from Stage 3 (Robotics → Motor Control). The courses also
exist only as raw files on disk — students cannot browse or read them from
the web app.

**Solution overview:**

| Layer | Change | Purpose |
|---|---|---|
| `learning-hub` — new module | `lib/rag/` | Chunk, embed, store, and retrieve course content |
| `learning-hub` — DB | New `course_chunks` + `courses` tables | Store parsed lessons and their vector embeddings |
| `learning-hub` — LLM | Augment prompt with retrieved context | Ground answers in curriculum |
| `learning-hub` — API | New `/api/courses` endpoints | Serve course structure and content to the frontend |
| `learning-hub` — UI | Course browser panel + chat integration | Students read lessons alongside the chat |
| `learning-hub` — CLI | `pnpm run ingest` script | Parse and embed course files into the database |

**Design decisions:**

* **Ollama embeddings, not a separate vector DB.** Ollama supports embedding
  models (e.g. `nomic-embed-text`, `all-minilm`). Since the entire stack runs
  locally on a single machine (Jetson Orin Nano target), adding a separate
  vector database (Chroma, Qdrant, etc.) is unnecessary complexity. PostgreSQL
  with `pgvector` extension stores embeddings natively — same DB, same Drizzle
  ORM, same connection.

* **Chunk by section, not fixed token windows.** Each lesson follows a
  consistent structure (Concept → Topics → Code → Action → Reflection →
  Extension). Splitting on `## ` headers preserves semantic coherence — each
  chunk is a complete thought. Typical chunk: 10–40 lines, well within the
  3B model's context window.

* **Retrieval at query time, not fine-tuning.** RAG is the right approach for
  a curriculum that will grow. New lessons are added by running the ingest
  script — no retraining needed. The 3B model stays generic; the curriculum
  provides the specificity.

* **Course browser as sidebar/panel, not separate pages.** The student should
  read course content *while* chatting. A collapsible course panel (or tab)
  next to the chat keeps both visible. Clicking a lesson loads it in the panel
  and optionally sets it as context for the next question.

* **Language-aware retrieval.** Courses exist in `en/`, `de/`, `fr/`. The
  retrieval system tags chunks with their language and filters accordingly.
  Default: English. Future: detect language from student's question.

---

## Phase 1 — PostgreSQL pgvector Setup

Enable vector storage in the existing PostgreSQL database.

- [x] **1.1 — Enable `pgvector` extension**
  The PostgreSQL Docker image must be swapped to one with pgvector pre-installed:
  ```yaml
  # docker-compose.yml — change:
  image: postgres:latest
  # to:
  image: pgvector/pgvector:pg17
  ```
  The existing `pgdata` volume is compatible — no data loss. Then run
  `CREATE EXTENSION IF NOT EXISTS vector;` via a Drizzle migration or
  setup script. Verify with `SELECT extname FROM pg_extension WHERE extname = 'vector';`.
  **Test:** Container starts; migration succeeds; extension is active.

- [x] **1.2 — Add `courses` table**
  Schema:
  ```sql
  courses (
    id TEXT PRIMARY KEY,           -- e.g. "en/programming/01-python-basics"
    language TEXT NOT NULL,         -- "en", "de", "fr"
    stage TEXT NOT NULL,            -- "linux-and-the-machine", "programming", etc.
    slug TEXT NOT NULL,             -- "01-python-basics"
    title TEXT NOT NULL,            -- "Python Basics" (from H1)
    file_path TEXT NOT NULL,        -- relative path from courses root
    content TEXT NOT NULL,          -- full raw markdown
    sort_order INTEGER NOT NULL,    -- for display ordering
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )
  ```
  Add Drizzle schema definition in `lib/db/schema.ts`.
  **Test:** `pnpm drizzle-kit push` succeeds; `pnpm typecheck` passes.

- [x] **1.3 — Add `course_chunks` table with vector column**
  Schema:
  ```sql
  course_chunks (
    id TEXT PRIMARY KEY,            -- e.g. "en/programming/01-python-basics#concept"
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    section TEXT NOT NULL,           -- "concept", "code", "action", etc.
    content TEXT NOT NULL,           -- the chunk text
    token_count INTEGER,            -- approximate token count
    embedding VECTOR(768) NOT NULL, -- nomic-embed-text dimension
    created_at TIMESTAMPTZ DEFAULT NOW()
  )
  ```
  Add GiST or IVFFlat index on `embedding` for fast similarity search.
  **Test:** Table created; can insert a row with a test vector.

- [x] **1.4 — Update `lib/env.ts` with new environment variables**
  Add:
  ```
  EMBEDDING_MODEL=nomic-embed-text   # Ollama embedding model
  RAG_TOP_K=3                        # Number of chunks to retrieve
  COURSES_PATH=../courses            # Path to course files
  ```
  All with sensible defaults so existing setups don't break.
  **Test:** `pnpm typecheck` passes; env validation works.

---

## Phase 2 — Embedding Client

New module to generate embeddings via Ollama's embedding API.

- [x] **2.1 — Create `lib/rag/embeddings.ts`**
  Function: `embed(text: string): Promise<number[]>`
  Calls `POST ${OLLAMA_BASE_URL}/api/embed` with the configured embedding
  model. Returns the vector array.
  Also: `embedBatch(texts: string[]): Promise<number[][]>` for bulk ingestion.
  **Test:** Unit test with mocked fetch; integration test against real Ollama
  (if available).

- [x] **2.2 — Create `lib/rag/retriever.ts`**
  Function: `retrieveChunks(query: string, options?: { language?: string, topK?: number }): Promise<CourseChunk[]>`
  1. Embed the query using `embed()`.
  2. Query `course_chunks` using pgvector cosine distance: `ORDER BY embedding <=> $queryVector LIMIT $topK`.
  3. Optionally filter by language via JOIN on `courses.language`.
  4. Return chunk content + metadata (course title, stage, section).
  **Test:** Integration test inserts known chunks, queries, verifies ranked results.

- [x] **2.3 — Create `lib/rag/context-builder.ts`**
  Function: `buildRagContext(chunks: CourseChunk[]): string`
  Formats retrieved chunks into a string for LLM injection:
  ```
  --- Course Material ---
  [Stage: Programming — Python Basics — Section: Concept]
  Python is the primary language for robotics prototyping...

  [Stage: Robotics — Motor Control — Section: Code]
  ...
  --- End Course Material ---
  ```
  Respects a max token budget (configurable, default 1500 tokens) to leave
  room for conversation context and the answer.
  **Test:** Unit test with mock chunks, asserts formatted output.

---

## Phase 3 — Course Ingestion Script

CLI script to parse courses and populate the database.

- [x] **3.1 — Create `lib/rag/parser.ts`**
  Function: `parseCourseFile(filePath: string, language: string): ParsedCourse`
  1. Read markdown file.
  2. Extract title from first `# ` heading.
  3. Split on `## ` headings into sections (Concept, Topics, Code, Action, etc.).
  4. Derive stage from directory name, slug from filename.
  5. Return structured object with metadata + section array.
  **Test:** Unit test on sample lesson file.

- [x] **3.2 — Create `scripts/ingest-courses.ts`**
  Runnable via `pnpm run ingest` (add to package.json scripts as
  `"ingest": "tsx scripts/ingest-courses.ts"`).
  Flow:
  1. Scan `COURSES_PATH` for all `*.md` files (skip README.md files).
  2. Parse each file with `parseCourseFile()`.
  3. Upsert into `courses` table.
  4. For each section, generate embedding via `embed()`.
  5. Upsert into `course_chunks` table.
  6. Print progress: `[12/34] Ingested en/programming/01-python-basics (6 chunks)`.
  7. Handle re-runs gracefully (upsert, not duplicate).
  **Test:** Run against the actual `courses/` directory; verify row counts.

- [x] **3.3 — Add `--language` and `--stage` filter flags**
  Allow partial ingestion: `pnpm run ingest -- --language en --stage programming`
  Useful for development and testing without embedding all 103 files.
  **Test:** Filter flags work; only matching files are processed.

- [x] **3.4 — Add `--dry-run` flag**
  Shows what would be ingested without writing to DB or calling embeddings.
  Useful for verifying the parser finds all files correctly.
  **Test:** Dry run lists files, reports chunk counts, writes nothing.

---

## Phase 4 — RAG-Augmented LLM Calls

Inject retrieved course material into the LLM prompt.

- [x] **4.1 — Update `LlmProvider` interface**
  Add optional `ragContext?: string` parameter to `ask()` and `askStream()`.
  The RAG context is injected into the system message or as a separate
  context message — before the conversation history.
  Existing calls without `ragContext` continue to work unchanged.
  **Test:** `pnpm typecheck` passes; existing tests still pass.

- [x] **4.2 — Update `OllamaProvider.formatMessages()` to include RAG context**
  When `ragContext` is provided, prepend it to the system prompt:
  ```
  {SYSTEM_PROMPT}

  The following course material may help answer the student's question.
  Reference it when relevant, but don't force it if the question is unrelated.

  {ragContext}
  ```
  Keep the system prompt concise — the RAG context does the heavy lifting.
  **Test:** Unit test asserts messages array includes RAG context.

- [x] **4.3 — Update `GeminiProvider` the same way**
  Same pattern for the Gemini implementation (for cloud fallback).
  **Test:** Unit test mirrors Ollama test.

- [x] **4.4 — Update `/api/ask` route with retrieval step**
  Before calling `provider.ask()`:
  1. `const chunks = await retrieveChunks(question)`.
  2. `const ragContext = buildRagContext(chunks)`.
  3. Pass `ragContext` to `provider.ask(question, context, ragContext)`.
  Also include `sources` in the response:
  ```json
  {
    "answer": "...",
    "voice_answer": "...",
    "conversation_id": "...",
    "sources": [
      { "course_id": "en/programming/01-python-basics", "title": "Python Basics", "section": "concept" }
    ]
  }
  ```
  **Test:** Integration test mocks retriever, asserts response includes sources.

- [x] **4.5 — Update `/api/ask/stream` route the same way**
  Same retrieval step. Include `sources` in the `done` SSE event.
  **Test:** Integration test reads stream, asserts `done` event has sources.

- [x] **4.6 — Show source references in the chat UI**
  After an assistant message, display small clickable source badges:
  `📖 Python Basics — Concept` | `📖 Motor Control — Code`
  Clicking a badge scrolls the course panel to that lesson (Phase 6).
  **Test:** Unit test renders message with sources, asserts badges appear.

---

## Phase 5 — Course Browser API

REST endpoints to serve the curriculum to the frontend.

- [x] **5.1 — Create `GET /api/courses`**
  Returns the course tree structure grouped by stage:
  ```json
  {
    "stages": [
      {
        "id": "linux-and-the-machine",
        "title": "Environment & First Control",
        "courses": [
          { "id": "en/linux-and-the-machine/01-the-linux-command-line", "title": "The Linux Command Line", "slug": "01-the-linux-command-line" },
          ...
        ]
      },
      ...
    ]
  }
  ```
  Query parameter: `?language=en` (default: en).
  **Test:** Integration test asserts correct stage grouping and ordering.

- [x] **5.2 — Create `GET /api/courses/:id`**
  Returns full course content + metadata:
  ```json
  {
    "id": "en/programming/01-python-basics",
    "title": "Python Basics",
    "stage": "programming",
    "language": "en",
    "content": "# Python Basics\n\n## Concept\n...",
    "sections": ["concept", "topics", "code", "action", "reflection", "extension"]
  }
  ```
  **Test:** Fetch known course, assert content matches file.

- [x] **5.3 — Create `GET /api/courses/:id/section/:section`**
  Returns a single section of a course (for granular loading).
  Useful for the chat source badges — load just the referenced section.
  **Test:** Fetch section, assert correct content.

---

## Phase 6 — Course Browser UI

Collapsible panel in the web app for reading course material.

- [x] **6.1 — Create `CoursePanel` component**
  A slide-out panel (or second sidebar on the right) that displays:
  1. **Course tree** — expandable stages → lesson list.
  2. **Lesson content** — rendered markdown with the existing prose styling.
  Uses shadcn `Sheet` or `ResizablePanel` component.
  Position: right side of the chat layout, collapsible.
  **Test:** Component renders; tree is navigable.

- [x] **6.2 — Create `CourseTree` component**
  Fetches `/api/courses` on mount. Renders:
  ```
  ▸ Stage 0 — Environment & First Control
  ▸ Stage 1 — Programming as Behavior
    ▸ Python Basics
    ▸ Data Structures & Algorithms
    ▸ C++ Fundamentals
    ...
  ▸ Stage 2 — Game Development
  ...
  ```
  Clicking a lesson fetches its content via `/api/courses/:id` and
  displays it in the panel.
  **Test:** Unit test with mocked API; tree renders stages and lessons.

- [x] **6.3 — Create `CourseContent` component**
  Renders the markdown content of a selected lesson using `react-markdown`
  with the same prose styling as chat messages. Includes:
  - Section navigation (jump to Concept / Code / Action / etc.).
  - Syntax-highlighted code blocks (rehype-highlight, already installed).
  **Test:** Renders sample lesson; code blocks are highlighted.

- [x] **6.4 — Add course panel toggle to `AppHeader`**
  A `BookOpen` icon button in the header toggles the course panel.
  State persisted in `localStorage` so it remembers open/closed.
  **Test:** Button toggles panel visibility.

- [x] **6.5 — Link source badges to course panel**
  When the user clicks a source badge on an assistant message (Phase 4.6),
  open the course panel (if closed) and navigate to the referenced lesson
  and section. Smooth scroll to the section heading.
  **Test:** Click badge → panel opens → correct lesson displayed.

- [x] **6.6 — "Ask about this lesson" button**
  Each lesson in the course panel has a button that pre-fills the chat
  input with a context-aware prompt, e.g.:
  _"I'm reading the Python Basics lesson. Can you explain [Concept]?"_
  This sets the lesson as explicit context for the next question.
  **Test:** Button pre-fills input; submitted question includes lesson reference.

---

## Phase 7 — System Prompt & RAG Tuning

Fine-tune how the LLM uses the retrieved curriculum context.

- [x] **7.1 — Update system prompt for RAG-aware behavior**
  Extend `lib/llm/system-prompt.ts`:
  ```
  When course material is provided below your instructions, use it to ground
  your answer. Reference specific lessons by name when relevant (e.g. "As
  covered in the Motor Control lesson..."). If the course material doesn't
  help with the question, answer from general knowledge and say so.
  ```
  Keep the existing concise/voice-friendly rules.
  **Test:** Manual test with curriculum questions; verify grounded answers.

- [x] **7.2 — Add retrieval quality fallback**
  In `retrieveChunks()`, add a minimum similarity threshold (e.g. 0.3).
  If no chunks meet the threshold, return empty — the LLM answers from
  general knowledge without RAG context. This prevents injecting irrelevant
  material that could confuse the small 3B model.
  **Test:** Query with unrelated topic returns no chunks.

- [x] **7.3 — Add `source_course` field to messages table**
  Store which courses were referenced in each answer:
  ```sql
  ALTER TABLE messages ADD COLUMN source_courses JSONB;
  ```
  Stored as `[{"course_id": "...", "section": "..."}]`.
  Enables replay: viewing a past conversation shows which lessons were used.
  **Test:** Integration test stores and retrieves source courses.

---

## Phase 8 — Tests & Validation

- [x] **8.1 — RAG module unit tests**
  Test suite in `tests/unit/rag/`:
  - `parser.test.ts` — File parsing, section splitting, metadata extraction.
  - `embeddings.test.ts` — Embedding API calls (mocked).
  - `retriever.test.ts` — Query construction, ranking, filtering.
  - `context-builder.test.ts` — Output format, token budget.
  Minimum: 20 test cases.

- [x] **8.2 — Course API integration tests**
  Test `/api/courses` and `/api/courses/:id` endpoints.
  Verify correct tree structure, content, and error handling (404 for unknown course).

- [x] **8.3 — RAG integration test**
  End-to-end: ingest a small test fixture (3 lessons), ask a question,
  verify the answer references curriculum content and sources are returned.

- [x] **8.4 — Course UI component tests**
  Test `CoursePanel`, `CourseTree`, `CourseContent` with React Testing Library.
  Mock API responses. Verify navigation, rendering, and interaction.

- [x] **8.5 — End-to-end manual test**
  Run full stack: ingest courses → ask curriculum questions → verify:
  - LLM answers reference specific lessons.
  - Source badges appear and link to course panel.
  - Course panel displays lessons with correct formatting.
  - Voice app receives grounded answers (via existing voice pipeline).
  Document results in this section.

---

## Appendix A — RAG Flow Diagram

```
Student asks: "How does PWM motor control work?"
        │
        ▼
┌─────────────────────────────┐
│ /api/ask  or  /api/ask/stream│
│                             │
│  1. embed(question)         │  ← Ollama /api/embed (nomic-embed-text)
│     → [0.12, -0.34, ...]   │
│                             │
│  2. retrieveChunks()        │  ← pgvector cosine search
│     → [                     │
│         { stage: "robotics",│
│           title: "Motor Control",
│           section: "concept",│
│           content: "PWM stands for..." },
│         { stage: "robotics",│
│           title: "Motor Control",
│           section: "code",  │
│           content: "```python\n..." },
│         { stage: "programming",
│           title: "Python Basics",
│           section: "code",  │
│           content: "class Motor:..." }
│       ]                     │
│                             │
│  3. buildRagContext(chunks)  │
│     → "--- Course Material ---
│        [Robotics — Motor Control — Concept]
│        PWM stands for...    │
│        ..."                 │
│                             │
│  4. provider.ask(           │
│       question,             │
│       conversationHistory,  │
│       ragContext             │  ← injected into system message
│     )                       │
│                             │
│  5. Return answer + sources │
└─────────────────────────────┘
```

---

## Appendix B — Embedding Model Choice

| Model | Dimensions | Size | Speed on RTX 2060 | Quality |
|-------|-----------|------|-------------------|---------|
| `nomic-embed-text` | 768 | 274 MB | ✅ Fast | ✅ Good |
| `all-minilm` | 384 | 45 MB | ✅ Very fast | Good |
| `mxbai-embed-large` | 1024 | 670 MB | Moderate | ✅ Best |

**Recommendation:** `nomic-embed-text` — best balance of quality and size.
On the Jetson Orin Nano (4–8 GB shared), `all-minilm` may be preferred
due to its tiny footprint (45 MB).

The embedding dimension in `course_chunks.embedding VECTOR(768)` should
match the chosen model. This is configured once during initial setup.

---

## Appendix C — Implementation Order & Dependencies

```
Phase 1 (pgvector + tables)
  └── Phase 2 (embedding client + retriever) depends on 1
        └── Phase 3 (ingestion script) depends on 2
              └── Phase 4 (RAG in LLM calls) depends on 3
                    └── Phase 7 (tuning) depends on 4

Phase 5 (course API) depends on Phase 1 only (courses table)
  └── Phase 6 (course UI) depends on 5
        └── Phase 4.6 + 6.5 (source badges ↔ panel linking) depends on 4 + 6

Phase 8 (tests) — ongoing, final validation pass after all phases
```

Recommended execution order:
1. **Phase 1** — pgvector + tables (foundation)
2. **Phase 2** — embedding client + retriever
3. **Phase 3** — ingestion script (now you can populate the DB)
4. **Phase 5** — course API (can run in parallel with Phase 4)
5. **Phase 4** — RAG-augmented LLM calls
6. **Phase 6** — course browser UI
7. **Phase 7** — prompt tuning and polish
8. **Phase 8** — full test pass

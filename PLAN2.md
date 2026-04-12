# LearningMachina — Dual Output: Chat + Voice

Feature plan for voice-optimised LLM responses. Both the learning-hub and
voice app are extended so every assistant message exists in two forms:

1. **`content`** — the full markdown-rich answer (chat UI, as today).
2. **`voice_content`** — a cleaned, speech-friendly version that Kokoro can
   pronounce naturally (no code, no list markers, no markdown syntax).

**Problem statement:**
Kokoro TTS reads the raw LLM output. When the answer contains numbered lists
("1. do this 2. do that"), code blocks, markdown formatting, or URLs, the
spoken output is garbled — wrong sentence breaks, every bracket and semicolon
pronounced, and number–dot sequences misinterpreted. The student hears noise
instead of an explanation.

**Solution overview:**

| Layer | Change | Purpose |
|---|---|---|
| `learning-hub` — new module | `lib/voice-adapter/` | Transform markdown→speech text (server-side, post-process) |
| `learning-hub` — DB | Add `voice_content` column to `messages` | Store the voice variant for replay & API |
| `learning-hub` — API | Return `voice_answer` / `voice_text` | Clients receive both variants |
| `learning-hub` — Chat UI | Label code blocks "Example 1 …" | Match the voice references |
| `voice` — new module | `voice_preprocessor.py` | Lightweight real-time text cleaning for streaming sentences |
| `voice` — hub_client | Parse `voice_text` from `done` event | Use server-generated voice text when available |

**Design decisions:**

* **Post-processing, not dual LLM generation.** Asking the LLM to produce two
  outputs would double token cost, break streaming (can't display partial JSON),
  and be non-deterministic. Instead, the server transforms the finished answer
  with a deterministic adapter.
* **Real-time streaming preserved.** The voice app speaks sentences as they
  arrive. A lightweight Python preprocessor cleans each sentence before TTS
  during streaming. Once the full answer is ready, the server's `voice_text`
  from the `done` SSE event can replace or confirm what was already spoken.
* **Markdown AST parsing on the server.** The learning-hub already uses
  `react-markdown` / `remark`. The voice adapter will use the same `unified` /
  `remark` ecosystem to parse the AST and produce speech-friendly text —
  reliable and well-tested.

---

## Phase 1 — Voice Text Adapter (learning-hub)

New module: `lib/voice-adapter/`

- [ ] **1.1 — Create `lib/voice-adapter/index.ts` with `toVoiceText(markdown: string): string`**
  Pure function. Parses the markdown AST (via `unified` + `remark-parse`) and
  walks the tree to produce a speech-friendly string. No side effects.
  **Test:** Unit tests with representative inputs → expected speech text.

- [ ] **1.2 — Code block → "See example N in the chat"**
  Track a running example counter. Each fenced code block (` ``` `) or indented
  code block is replaced with the sentence: _"See example {N} in the chat."_
  Inline code (`` `variable` ``) is kept as-is if it's a single word/identifier
  (pronounceable); replaced with _"see the code in the chat"_ if it contains
  operators, brackets, or multi-token expressions.
  **Test:** `"Use `map()` to …"` → `"Use map to …"`.
  `"Run:\n```\nnpm install\n```"` → `"Run: See example 1 in the chat."`.

- [ ] **1.3 — Numbered lists → natural language**
  Convert `1. First step\n2. Second step\n3. Third step` into
  _"First, first step. Second, second step. Third, third step."_
  Use ordinal words for items 1–10 ("First" … "Tenth"); beyond that use
  _"Step 11, …"_.
  **Test:** 3-item list → three ordinal sentences.

- [ ] **1.4 — Bullet lists → natural sentences**
  Convert `- item A\n- item B\n- item C` into joined prose.
  If the list has a preceding paragraph (context sentence), keep it and append
  items separated by commas/semicolons. If standalone, prefix with
  _"Here are a few points:"_.
  **Test:** Bullets after "You can:" → "You can: item A, item B, and item C."

- [ ] **1.5 — Strip remaining markdown syntax**
  - Bold / italic / strikethrough → plain text (keep words, drop markers).
  - Headers (`## Heading`) → the heading text followed by a period.
  - Links `[text](url)` → the link text only. (URLs are unpronounceable.)
  - Images `![alt](src)` → _"There is an image: {alt}."_
  - Horizontal rules → omit.
  - Block quotes → keep text, drop `>` marker.
  - Tables → _"See the table in the chat."_
  **Test:** Each transformation has dedicated unit test.

- [ ] **1.6 — Final clean-up pass**
  - Collapse multiple spaces / blank lines.
  - Normalise punctuation (no double periods, no leading/trailing whitespace).
  - Replace common abbreviations that Kokoro mis-pronounces (e.g. "e.g." →
    "for example", "i.e." → "that is", "etc." → "and so on").
  **Test:** Round-trip test on 5+ realistic LLM answers.

---

## Phase 2 — Database & API Changes (learning-hub)

- [ ] **2.1 — Add `voice_content` column to `messages` table**
  Alter table: `ALTER TABLE messages ADD COLUMN voice_content TEXT;`
  Create Drizzle migration. Column is nullable (existing rows stay `NULL`).
  **Test:** `pnpm drizzle-kit push` succeeds; `pnpm typecheck` passes.

- [ ] **2.2 — Update `addMessage()` to accept and store `voice_content`**
  Extend `lib/db/queries.ts` → `addMessage(…, voiceContent?: string)`.
  **Test:** Integration test inserts a message with voice_content, reads it back.

- [ ] **2.3 — Update `/api/ask` route**
  After `provider.ask()` returns the answer:
  1. Call `toVoiceText(answer)` to produce voice text.
  2. Store both `content` and `voice_content` in the DB.
  3. Return `{ answer, voice_answer, conversation_id, message_id }`.
  **Test:** Unit test mocks LLM, asserts response includes `voice_answer`.

- [ ] **2.4 — Update `/api/ask/stream` route**
  After the stream completes and `fullAnswer` is assembled:
  1. Call `toVoiceText(fullAnswer)`.
  2. Store both in DB.
  3. Include `voice_text` in the `done` SSE event payload:
     `event: done\ndata: { conversation_id, message_id, full_text, voice_text }`
  **Test:** Integration test reads SSE stream, asserts `done` event has `voice_text`.

- [ ] **2.5 — Update `GET /api/conversations/:id` to include voice_content**
  Messages array includes `voice_content` field (nullable) for each message.
  **Test:** Fetch conversation, assert voice_content present on assistant messages.

- [ ] **2.6 — Update EventBus events**
  `conversation:updated` message payload includes `voice_content` for the
  assistant message, so other clients (future voice tabs) can access it.
  **Test:** EventBus unit test verifies payload shape.

- [ ] **2.7 — Update TypeScript types**
  Add `voice_content?: string | null` to the `Message` interface.
  Add `voice_answer?: string` to `AskResponse`.
  Add `voice_text?: string` to `StreamDoneEvent`.
  **Test:** `pnpm typecheck` passes.

---

## Phase 3 — Real-time Voice Preprocessor (voice app)

The voice app speaks sentences as they stream in — before the server's final
`voice_text` is available. This phase adds a lightweight Python text cleaner
that runs on each sentence before it hits Kokoro.

- [ ] **3.1 — Create `voice/text_processing/__init__.py` + `voice_preprocessor.py`**
  Module with function `clean_for_speech(text: str) -> str`.
  Works on a single sentence or short paragraph (not full markdown documents).
  Transformations (regex / simple parsing — no heavy dependencies):
  1. Strip fenced code blocks (``` … ```) → _"See the example in the chat."_
  2. Strip inline code backticks, keep the word inside if simple identifier.
  3. Strip bold `**word**` / italic `*word*` markers.
  4. Convert numbered-list prefixes: `"1. "` → `"First, "` (up to 10).
  5. Strip bullet markers (`- `, `* `).
  6. Strip URLs (`https://…`) → _"see the link in the chat"_.
  7. Replace "e.g." → "for example", "i.e." → "that is".
  8. Collapse whitespace.
  **Test:** `pytest` unit tests for each transformation.

- [ ] **3.2 — Integrate preprocessor into `VoiceApp._turn()`**
  Before passing each sentence to `_speak()`:
  ```python
  for sentence in sentences:
      cleaned = clean_for_speech(sentence)
      if self.cfg.tts_engine == "console":
          print(cleaned, end=" ", flush=True)
      else:
          await self._speak(cleaned)
          print(sentence, end=" ", flush=True)  # print original to console
  ```
  Note: console still shows the original text for readability; only TTS gets
  the cleaned version.
  **Test:** Manual test with console TTS engine; unit test mocking TTS.

- [ ] **3.3 — Add config toggle `VOICE_PREPROCESS=true`**
  Env var (default `true`) to enable/disable the preprocessor. Useful for
  debugging or comparing raw vs cleaned output.
  **Test:** Config loads correctly with/without the var.

---

## Phase 4 — Voice App Hub Client Updates

- [ ] **4.1 — Update `HubClient.ask()` to return `voice_answer`**
  Parse `voice_answer` from the JSON response (fallback to `answer` if absent).
  Add field to `AskResponse` dataclass.
  **Test:** Unit test with mocked HTTP response.

- [ ] **4.2 — Update `HubClient.ask_stream()` to capture `voice_text`**
  When the `done` event arrives, store `voice_text` alongside
  `conversation_id`. Expose via property `last_voice_text`.
  **Test:** Unit test with mocked SSE stream.

- [ ] **4.3 — Update `VoiceApp._turn()` to use server voice text**
  After streaming completes:
  - If `hub.last_voice_text` is available and non-empty, optionally re-speak
    the full answer from server voice text (config: `VOICE_USE_SERVER_TEXT`).
  - Default behaviour: real-time streaming with client preprocessor (Phase 3)
    is the primary path. Server voice text is stored for future use (history
    replay, etc.) but not re-spoken by default to avoid double-speaking.
  **Test:** Manual test toggling `VOICE_USE_SERVER_TEXT`.

---

## Phase 5 — Chat UI Code Block Labels

So the student can match voice references ("See example 1") to code in the chat.

- [ ] **5.1 — Add example labels to code blocks in `MessageBubble`**
  Extend the `pre` component override in `ReactMarkdown` to render a label
  badge: _"Example 1"_, _"Example 2"_, etc. Position: top-left of the code
  block, next to the existing copy button.
  Use a simple counter scoped per message (reset for each assistant message).
  **Test:** Unit test renders message with 2 code blocks, asserts "Example 1"
  and "Example 2" labels.

- [ ] **5.2 — Style the label badge**
  Use shadcn `Badge` component, muted variant. Small font, doesn't interfere
  with the copy button or code readability.
  **Test:** Visual check; unit test confirms Badge renders.

---

## Phase 6 — Tests & Validation

- [ ] **6.1 — Voice adapter unit tests**
  Comprehensive test suite in `tests/unit/voice-adapter.test.ts`:
  - Code blocks (fenced, indented, inline)
  - Numbered lists (1–10+)
  - Bullet lists (with/without context sentence)
  - Mixed content (paragraph + list + code + paragraph)
  - Edge cases: empty input, no markdown, already plain text
  - Abbreviation replacements
  Minimum coverage: 15 test cases.

- [ ] **6.2 — Python preprocessor unit tests**
  Test suite in `voice/tests/test_voice_preprocessor.py`:
  - Each transformation individually
  - Combined transformations
  - Pass-through for already-clean text
  - Edge cases: empty string, whitespace only
  Minimum coverage: 12 test cases.

- [ ] **6.3 — API integration tests**
  Test `/api/ask` and `/api/ask/stream` return voice text fields.
  Test `GET /api/conversations/:id` messages include `voice_content`.

- [ ] **6.4 — End-to-end manual test**
  Run learning-hub + voice app together. Ask questions that trigger:
  - Code examples → verify Kokoro says "See example 1" instead of reading code
  - Numbered steps → verify Kokoro says "First, … Second, …"
  - Mixed content → verify natural speech flow
  Document results in this section.

---

## Appendix A — Voice Adapter Transformation Examples

### Input (LLM markdown):
```markdown
To install the package, run:

```bash
npm install express
```

Then create your server:

```javascript
const app = require('express')();
app.get('/', (req, res) => res.send('Hello'));
app.listen(3000);
```

Key steps:
1. Install the dependency
2. Import and configure
3. Start the server on port 3000

You can also use `yarn add express` as an alternative.
```

### Output (voice text):
```
To install the package, run: See example 1 in the chat.

Then create your server: See example 2 in the chat.

Key steps: First, install the dependency. Second, import and configure.
Third, start the server on port 3000.

You can also use yarn add express as an alternative.
```

### Input (LLM with bullet list):
```markdown
The main differences are:
- **Performance**: React uses a virtual DOM
- **Syntax**: Vue uses templates, React uses JSX
- **Learning curve**: Vue is generally easier for beginners
```

### Output (voice text):
```
The main differences are: Performance — React uses a virtual DOM;
Syntax — Vue uses templates, React uses JSX; and Learning curve —
Vue is generally easier for beginners.
```

---

## Appendix B — Implementation Order & Dependencies

```
Phase 1 (voice adapter)
  └── Phase 2 (API + DB) depends on 1
        ├── Phase 4 (voice client) depends on 2
        └── Phase 5 (chat UI labels) independent of 2 (can parallel)
Phase 3 (voice preprocessor) — independent, can start in parallel with Phase 1
Phase 6 (tests) — partially parallel with each phase
```

Recommended execution order:
1. **Phase 1** + **Phase 3** in parallel (adapter + preprocessor)
2. **Phase 2** (API/DB — needs Phase 1 complete)
3. **Phase 4** + **Phase 5** in parallel (voice client + UI labels)
4. **Phase 6** (validation — ongoing, final pass)

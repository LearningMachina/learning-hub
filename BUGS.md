# LearningMachina known and fixed bug tracker

## ✅ 7 voice app code examples
- when the output contains inline code examples, the voice app says "see in the chat", for example for this answer:
`<li><strong>Detect arrow keys</strong>: Use <code>key.code == "up"</code> or <code>key.code == "down"</code> for up and down arrow presses, respectively.</li>`
it would say twice "see the chat" - but it could simply say "key dot code equals up or key dot code equals down"
Maybe it makes more sense to say "see the code in the chat" only for code blocks that are longer and convert short snippets into voice?
- all examples in the chat have "Example 2" as title. Should be properly enumerated inside the conversation.
- sometimes the voice app still read the full example code block from a message.
**Fix (3 sub-bugs):**
- **Inline code verbalization**: Added `verbalizeCode()` function in both TS voice adapter and Python preprocessor. Short inline code (≤40 chars) is converted to spoken form (`key.code == "up"` → "key dot code equals up"). Symbols mapped: `.` → dot, `==`/`===` → equals, `!=`/`!==` → not equals, `=>` → arrow, brackets/quotes removed. Long or complex code still says "see the code in the chat".
- **Example numbering**: Replaced React `useRef` counter (broken by Strict Mode double-invocation) with CSS counters (`counter-reset: code-example` on `.prose`, `counter-increment` on `.code-example-header`). CSS counters are computed by the browser layout engine, immune to React rendering behavior.
- **Streaming code block reading**: Added `StreamingVoicePreprocessor` class that tracks code-fence open/close state across streaming chunks. Used in `main.py`'s streaming loop instead of stateless `clean_for_speech()`. Code block content is suppressed; "See the example in the chat" announced once.


## ✅ 6 Web app has different top menus
The top menu has a header with a side bar trigger button , a header, a badge and theme switch (dark / light theme) , but on `http://localhost:3000/history` page it is different (different header, only theme switch).
Good UI / UX should have consistent menu and sidebars. Make sure that it is the same menu, maybe extend the menu header to "Learning Hub - <page name>" ?
So for conversations it would be "Learning Hub - <conversation name>"
For history it would be "Learning Hub - Conversation History"
**Fix:** Extracted a shared `AppHeader` component (`components/shared/app-header.tsx`) with SidebarTrigger, title ("Learning Hub — subtitle"), ProviderBadge, and ThemeToggle. Both `ChatLayout` and `HistoryPage` now use `AppHeader`. Chat pages pass the conversation title as subtitle; history passes "Conversation History".

## ✅ 5 Web app shows empty conversation for non-existing conversation id
If I open a non existing conversation ID in the browser (for exmaple `http://localhost:3000/c/conv_ewb6imtf` after the test db has been wiped),
the web app will show an empty conversation without any error. If I write a new message in that conversation, I will get the Error "Conversation not found" displayed in the app.
The behaviour should be: when I try to open a non existing conversation, the app should display directly the error and disable chat input. Also the error should advice the user to open a new chat.
**Fix:** Chat page now checks the API response status — on 404 or error, renders `ConversationNotFound` component with a clear message and "Start a new chat" button (no chat input shown).


## ✅ 4 Web app conversation can not scroll
In a longer conversation, the web app scrolls automatically to the last messages, but as a user, I can not scroll up to see older messages.
**Fix:** Two issues — (1) `ScrollArea` with `flex-1` in a flex column needed `min-h-0` to constrain its height (without it, the container grew to content size instead of scrolling), (2) `scrollIntoView` fired on every message change, overriding manual scroll. Now only auto-scrolls when user is within 100px of the bottom.

## ✅ 3 Web app: Messages disappear in a conversation
When I use the voice app, new messages for this conversation are loaded in the web app automatically, but it can happen that existing messages disappear from the same conversation.
If I reload the web app, the full conversation (all messages) is properly displayed again and new messages are then added without removing old messages.
**Fix:** The real-time event handler called `setMessages((prev) => [...prev, newMsg])` but `prev` was the hook's internal state (`[]`), not the SSR-loaded `initialMessages`. This made `allMessages` switch from `initialMessages` to the hook state (containing only the new message). Fixed by seeding from `initialMessages` when internal state is empty: `const base = prev.length > 0 ? prev : initialMessages`.


## ✅ 2 Web app does not render list numbers
LLM Response with list, numbers are not rendered
Example: The response message is stored like this in the database:
```
To control a robot over Wi-Fi: 1. Set up a server-side framework for your web app.2. Implement WebSockets or RESTful APIs.
```

The web app renders it like this:
```
<p>To control a robot over Wi-Fi:</p>
<ol>
<li>Set up a server-side framework for your web app.</li>
<li>Implement WebSockets or RESTful APIs.</li>
</ol>
```
**Fix:** Installed `@tailwindcss/typography` and added `@plugin "@tailwindcss/typography"` to `globals.css`. The `prose` classes on the message bubble now correctly style `<ol>`, `<ul>`, `<li>` elements with visible list markers/numbers.

## ✅ 1 Web app has no loading indicator
The learning-hub web app waiting for a response shows an empty text bubble instead of showing a loading icon.
Improve the web UI and UX by adding a loading spinner with a hint "Waiting for response" , when the app is waiting for a response from the server.
Otherwise the user does not know what is happening (is the app loading or did it crash?).
**Fix:** Added a "Thinking…" state with a spinning `Loader2` icon in `MessageBubble` when `isStreaming=true` and `content=""`. Wired `streamingMessageId` from `ChatLayout` → `MessageList` → `MessageBubble` so the loading state activates correctly during streaming.
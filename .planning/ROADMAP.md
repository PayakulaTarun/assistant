# Roadmap — Personal AI Operator v1.0

## Milestone 1 — Production-Ready MVP

### Phase 1 — UI Polish & Markdown Rendering ⬜
**Goal:** Make the chat interface production-quality: animated typing dots, proper markdown rendering with syntax highlighting, copy-message button, message timestamps.

**Deliverables:**
- Install `react-markdown` + `highlight.js` for code blocks
- Replace pulse typing indicator with animated bouncing dots
- Add copy-to-clipboard button on message hover
- Add timestamp display on each message
- Polished assistant avatar / user avatar

**Requirements:** REQ-01, REQ-10, REQ-09

---

### Phase 2 — Real Tool System & Tool Visibility ⬜
**Goal:** Replace simulated web search with real DuckDuckGo search. Show tool call execution inline in chat so users can see what the AI is doing.

**Deliverables:**
- Replace `search_the_web` stub with `duckduckgo-search` Python library
- Add tool call visibility — special "tool use" message type in chat
- Backend: return tool_calls metadata in ChatResponse
- Frontend: render tool-use cards (tool name + input/output summary)
- Fix any LangChain deprecation warnings

**Requirements:** REQ-02, REQ-07

---

### Phase 3 — Conversation Persistence ⬜
**Goal:** Persist chat history across page refreshes using localStorage. Ability to start a new conversation. Sidebar shows recent conversation titles.

**Deliverables:**
- Conversation storage layer (localStorage with conversation list)
- "New Chat" button wires up correctly
- Conversation list in left sidebar with clickable history
- Auto-title conversations from first message
- Export conversation as markdown

**Requirements:** REQ-03, REQ-04

---

### Phase 4 — Backend Reliability & Connection Status ⬜
**Goal:** Backend health check endpoint, frontend shows real-time connection status. Graceful degradation when backend is offline with retry logic.

**Deliverables:**
- `GET /health` endpoint with uptime + tool status
- Frontend ConnectionStatus badge (green/amber/red pulsing dot)
- Error boundary in React for uncaught render errors
- Auto-retry on failed fetch (3 attempts, exponential backoff)
- Show "Backend offline — reconnecting..." message in chat

**Requirements:** REQ-05, REQ-06

---

### Phase 5 — Mobile Responsive & UX Polish ⬜
**Goal:** Full mobile breakpoint support. Sidebar collapses on mobile. All interactions work on touch. Keyboard shortcut for focus.

**Deliverables:**
- Mobile sidebar: collapsible drawer (hamburger menu)
- Touch-friendly message actions
- Cmd/Ctrl+K global keyboard shortcut to focus input
- Auto-grow textarea (rows expand as user types)
- Smooth scroll-to-bottom on new messages
- Right sidebar hidden on tablet/mobile

**Requirements:** REQ-08, REQ-14

---

### Phase 6 — Settings, Docs & Final Polish ⬜
**Goal:** Settings panel for model configuration. Complete README and `.env.example`. Final visual and UX audit.

**Deliverables:**
- Settings panel slide-over (system prompt override, temperature slider)
- `.env.example` with all vars documented
- `README.md` with setup, run, and deployment instructions
- Final CSS polish: consistent spacing, transitions on all interactive elements
- `STATE.md` updated with all decisions

**Requirements:** REQ-11, REQ-12, REQ-13

---

## Legend
⬜ Not Started | 🔄 In Progress | ✅ Complete

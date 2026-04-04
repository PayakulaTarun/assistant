# Requirements — Personal AI Operator v1.0

## v1 Scope

### Must Have (Blocking Launch)
- [ ] REQ-01: Markdown rendering in assistant messages (code, bold, lists, links)
- [ ] REQ-02: Real DuckDuckGo web search tool integration
- [ ] REQ-03: Conversation persistence via localStorage
- [ ] REQ-04: New conversation / clear chat action
- [ ] REQ-05: Backend health check endpoint + frontend connection status badge
- [ ] REQ-06: Error boundary + graceful degradation when backend offline
- [ ] REQ-07: Tool execution call shown in chat messages (which tool, what query)
- [ ] REQ-08: Mobile responsive layout
- [ ] REQ-09: Copy message to clipboard button
- [ ] REQ-10: Animated typing indicator (dots, not pulse text)

### Should Have (Important)
- [ ] REQ-11: Settings panel (system prompt override, temperature slider)
- [ ] REQ-12: `.env.example` + README with full setup instructions
- [ ] REQ-13: Message timestamps
- [ ] REQ-14: Keyboard shortcut: Cmd/Ctrl+K to focus input

## v2 Scope (Out of Scope Now)
- Streaming responses
- Voice input
- Google Calendar / Gmail OAuth
- Docker deployment
- Multi-user / auth

## Traceability

| Req | Phase |
|---|---|
| REQ-01, REQ-10 | Phase 1 — UI Polish |
| REQ-02, REQ-07 | Phase 2 — Tool System |
| REQ-03, REQ-04 | Phase 3 — Persistence |
| REQ-05, REQ-06 | Phase 4 — Reliability |
| REQ-08, REQ-09 | Phase 5 — UX Polish |
| REQ-11, REQ-12, REQ-13, REQ-14 | Phase 6 — Settings & Docs |

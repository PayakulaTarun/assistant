# Requirements — Personal AI Operator v2.0 (The RALPH Milestone)

## Milestone 2 — Refactor & Security Hardening

### Must Have (Blocking)
- [ ] REQ-2.1: Split `App.jsx` into smaller, reusable components (`ChatBox`, `SideBar`, `SettingsPanel`, `MessageBubble`)
- [ ] REQ-2.2: Hardened path traversal protection in `manage_local_files` tool (using `Path.is_relative_to`)
- [ ] REQ-2.3: Improved agent caching in backend (move `_agent_executor` into a thread-safe singleton or better session-based store)
- [ ] REQ-2.4: Consistent model selection logic (actually update the agent when the frontend setting changes)
- [ ] REQ-2.5: Add `logging` to backend (instead of just `print()`)

### Should Have (Important)
- [ ] REQ-2.6: Async tool execution in Python (using `asyncio` for DuckDuckGo search)
- [ ] REQ-2.7: Backend environment validation (ensure `GOOGLE_API_KEY` is present before booting)
- [ ] REQ-2.8: Add "Clear Memory" button in UI Settings to call the clear endpoint

### Nice to Have
- [ ] REQ-2.9: Toast notifications for tool execution results
- [ ] REQ-2.10: Unit tests for tool logic

## Traceability

| Req | Phase |
|---|---|
| REQ-2.2, REQ-2.3, REQ-2.4 | Phase 1 — Backend Hardening |
| REQ-2.1, REQ-2.8 | Phase 2 — UI Decomposition |
| REQ-2.6, REQ-2.5, REQ-2.7 | Phase 3 — Reliability & Logs |

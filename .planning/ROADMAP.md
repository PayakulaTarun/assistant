# Roadmap — Personal AI Operator v2.0 (The RALPH Milestone)

## Milestone 2 — Refactor & Security Hardening

### Phase 1 — Backend Hardening & Secure Tools ⬜
**Goal:** Harden the `manage_local_files` tool against path traversal and improve agent-executor singleton logic.

**Deliverables:**
- Update `tools.py` with `Path` based security (must stay within `workspace/` or subdirs)
- Refactor `main.py` -> `get_agent_executor` as a thread-safe singleton
- Add `logging` module configuration in `main.py`
- Add startup check for `GOOGLE_API_KEY`

**Requirements:** REQ-2.2, REQ-2.3, REQ-2.4, REQ-2.5, REQ-2.7

---

### Phase 2 — UI Decomposition & Components ⬜
**Goal:** Split the monolithic `App.jsx` (>800 lines) into small, manageable components.

**Deliverables:**
- Extract `MessageList` component
- Extract `SideBar` and `ConvItem`
- Extract `SettingsSlideOver`
- Extract `MessageInput`
- Clean up main `App.jsx` to be a high-level orchestrator
- Add "Clear Memory" button in Settings that hits the `/v1/memory/clear` endpoint

**Requirements:** REQ-2.1, REQ-2.8

---

### Phase 3 — Performance & Reliability ⬜
**Goal:** Improve tool performance and add final-polish features.

**Deliverables:**
- Make `search_the_web` async if possible (via `asyncio` or `httpx`)
- Add structured error messages for tool failures
- Final visual audit (RALPH loop)

**Requirements:** REQ-2.6, REQ-2.9, REQ-2.10

---

## Legend
⬜ Not Started | 🔄 In Progress | ✅ Complete

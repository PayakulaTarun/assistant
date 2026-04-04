# Technical Concerns & Debt

## Core Framework Debt
- **Single File UI**: `App.jsx` is currently a monolithic file (>800 lines). This is becoming difficult to navigate and maintain.
- **Agent Caching**: `_agent_executor` is a global variable in `backend/main.py`. This isn't thread-safe for multi-user scenarios and may cause stale state if not properly reset.
- **Error Boundaries**: Frontend currently lacks a unified React Error Boundary, relying on `try/catch` within `handleSend`.

## Security Concerns
- **File Management**: `manage_local_files()` uses `os.path.basename()` but doesn't explicitly restrict subdirectories within `workspace/`. A malicious user might attempt more sophisticated path-traversal or symlink attacks.
- **Image Content**: Base64 image payloads are sent directly over the wire without resizing or compression on the client, which may lead to high latency on mobile.
- **Secrets Management**: Some environment checks are hardcoded to `GOOGLE_API_KEY`, making it harder to add other providers (OpenAI/Anthropic) later.

## Logic & Performance
- **Sync Tools**: All tools in `backend/tools.py` are synchronous. I/O-bound tasks (like web search) may block the entire event loop under load.
- **State Hydration**: Client/Server state sync relies on a simple `/v1/memory/clear` call. There's no systematic way to "push" fresh context from the client to the agent except via the message history.
- **Markdown Overhead**: `react-markdown` + `rehype-highlight` + `remark-gfm` is a heavy dependency stack for a simple chat interface.
- **Vite Warning**: Chunks larger than 500kB (due to `highlight.js` bundles) may affect initial load performance.

## Bug Backlog
- [ ] Model 404 (Safeguarded in v1.1 but needs a cleaner model enumeration API).
- [ ] Initial View Sticking (Fixed in v1.1 via `useEffect` auto-selection).
- [ ] LocalStorage Key Confusion (Bumped to `v1-1` to force fix).

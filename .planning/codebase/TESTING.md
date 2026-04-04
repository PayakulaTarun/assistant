# Testing Patterns

## Backend — Python
- **Verification Framework**: Currently uses manual testing via `curl` and `lsof`.
- **Framework Integration**: `pytest` is not yet configured but is the recommended standard.
- **Agent Testing**: Manual walkthroughs to verify ReAct reasoning steps and tool execution.
- **Diagnostic API**: `GET /health` is the primary automated check for backend reachability.

## Frontend — React
- **Development Feedback**: `npm run dev` with HMR (hot module replacement).
- **Production Build Check**: `npm run build` is used to verify Rolldown/Vite tree shaking and bundle size.
- **Console Logs**: Primarily used to debug `localStorage` and `fetch()` lifecycle in `App.jsx`.
- **Connection Status Badge**: Visual indicator (pulsing dot) within the UI for live connection testing.

## Automation & CI
- **GSD (Get Shit Done)**: Used as the meta-prompting framework for feature implementation and verification.
- **Verification Pass**: Manual validation of 404 model errors and uvicorn startup.

## Testing Roadmap (M2)
- [ ] Implement `pytest` for tool logic in `backend/tools.py`.
- [ ] Setup `Vitest` for React hook verification in `frontend/src/App.jsx`.
- [ ] Add `Playwright` for E2E user-flow testing (chat interaction, image upload).

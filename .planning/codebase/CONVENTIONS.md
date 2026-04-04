# Coding Conventions

## General Standards
- **Naming**: Use `snake_case` for Python and `camelCase` for Javascript / React.
- **Indentation**: Use 4 spaces for Python and 2 spaces for Javascript.
- **Comments**: Use docstrings for Python functions and JSDoc for complex React components.

## Backend — Python / FastAPI
- **LLM Factory**: `_make_llm` uses a unified function to ensure consistent Gemini configuration across use cases.
- **Agent Logic**: Modularized using LangChain `@tool` decorators to separate business logic from orchestration.
- **Errors**: Standard FastAPI HTTPException for API errors, with graceful AI fallback strings in `chat_interaction`.
- **Environment**: All configuration should be pulled from `.env` using `os.getenv()`.

## Frontend — React / TailwindCSS
- **Component Style**: Function components using React Hooks (`useState`, `useEffect`, `useRef`, `useCallback`).
- **Styling**: Single source of styling in `index.css` using TailwindCSS v4 `@theme` and `@utility`.
- **Design Tokens**: Standardized dark-mode palette (`dark-bg`, `dark-card`, `dark-border`).
- **Animations**: Prefer `framer-motion` for all transitions and micro-interactions.
- **Communication**: Use `fetch()` with retry logic and state indicators (connected, connecting, offline).
- **Persistence**: Store all non-critical UI state in `localStorage` with a unified `useLocalStorage` hook.

## AI Behavioral Patterns
- **Conciseness**: High priority on summarized search results via `duckduckgo-search`.
- **Transparency**: Tool execution call must be clearly visible in the UI (cards).
- **Proactiveness**: Use the `systemPrompt` defined in `DEFAULT_SETTINGS` to steer behavior.
- **Stability**: Always handle potential 404s or model naming changes via the `_make_agent_executor` safeguard.

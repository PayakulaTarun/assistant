# Technology Stack

## Languages & Runtime
- **Backend**: Python 3.12+ (Virtual environment in `backend/venv/`)
- **Frontend**: Javascript / React (Node.js 18+ runtime)

## Backend Frameworks
- **Web API**: [FastAPI](https://fastapi.tiangolo.com/) - High-performance Python web framework
- **Server**: [uvicorn](https://www.uvicorn.org/) - ASGI server for Python
- **AI Orchestration**: [LangChain](https://www.langchain.com/) v0.3.4
- **LLM**: [Google Gemini 1.5 Flash](https://aistudio.google.com/) via `langchain-google-genai`
- **Search**: `duckduckgo-search` (no-key web search)
- **Environment**: `python-dotenv` for `.env` management

## Frontend Frameworks
- **UI Architecture**: [React 19](https://react.dev/) (Vite-based)
- **Styling**: [TailwindCSS v4](https://tailwindcss.com/) with `@tailwindcss/postcss`
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/icons)
- **Code Highlighting**: [highlight.js](https://highlightjs.org/) + `rehype-highlight`
- **Markdown Rendering**: [react-markdown](https://github.com/remarkjs/react-markdown)

## Data & Persistence
- **Conversation State**: `localStorage` (frontend-driven)
- **Agent Memory**: `ConversationBufferMemory` (backend-driven, in-memory)
- **Workspace**: Local directory `backend/workspace/` for sidekick-managed files

## Configuration
- `backend/.env`: Environment variables (API keys)
- `backend/requirements.txt`: Python package manifest
- `frontend/package.json`: Node package manifest

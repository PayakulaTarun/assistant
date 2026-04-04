# Directory Structure

## Repository Root
- `README.md`: Project description and quickstart.
- `.planning/`: GSD project state, requirements, and roadmap.
- `.agent/`: GSD platform and skills.

## Backend — `/backend`
Python FastAPI + LangChain server.
- `main.py`: Entry point for API, LLM factory, and Agent logic.
- `tools.py`: Search and file management tool decorators.
- `requirements.txt`: Python package manifest.
- `venv/`: Local Python virtual environment (gitignored).
- `workspace/`: Directory for agent-managed files.

## Frontend — `/frontend`
React 19 + Vite + TailwindCSS v4 SPA.
- `index.html`: Base HTML template.
- `package.json`: NPM package manifest.
- `vite.config.js`: Build and dev-server configuration.
- `tailwind.config.js`: PostCSS and styling configuration.
- `src/`:
  - `main.jsx`: React root mount point.
  - `App.jsx`: Main UI component containing the complete chat interface and state logic.
  - `index.css`: Global styling using TailwindCSS v4 @utility and custom prose styles.
  - `assets/`: Static image assets (icons, splash screens).
- `dist/`: Build artifacts (gitignored).
- `public/`: Public static assets (favicon, etc).

## Key Files & Logic Locations
- **API Entry**: `backend/main.py`
- **ReAct Agent**: `backend/main.py` -> `_make_agent_executor`
- **Search Tool**: `backend/tools.py` -> `search_the_web`
- **UI State**: `frontend/src/App.jsx`
- **Styling Tokens**: `frontend/src/index.css`
- **Markdown Config**: `frontend/src/App.jsx` -> `ReactMarkdown`

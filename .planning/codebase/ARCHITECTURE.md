# System Architecture

## Design Pattern: ReAct Agent
The project follows the [ReAct framework](https://react-lm.github.io/) (Reasoning + Acting) for LLM-driven autonomy.

### Core Components:
1.  **Orchestrator (`backend/main.py`)**:
    -   FastAPI server providing a `/v1/chat` endpoint.
    -   Uses `AgentExecutor` from LangChain to manage the interaction loop.
    -   Implements **Lazy Initialization** for the agent to allow per-request model/prompt configuration.
2.  **Tool Registry (`backend/tools.py`)**:
    -   Exposes Python functions as LangChain `@tool` entities.
    -   Includes `search_the_web` and `manage_local_files`.
3.  **Client UI (`frontend/src/App.jsx`)**:
    -   Single-page React application that manages conversation state using and `localStorage`.
    -   Requests are sent to the backend for AI reasoning.
    -   Renders tool execution metadata as interactive UI components (cards).

## Data Flow
1.  **User Input**: Captured in `frontend/src/App.jsx`.
2.  **Multimodal Handling**:
    -   If an image is attached, it's sent as base64 to the `/v1/chat` backend and routed directly to the LLM (bypassing the agent executor for direct vision analysis).
3.  **Agent Reasoning Loop**:
    -   If text input only, `AgentExecutor` takes over.
    -   Agent reasons → Tool call (DuckDuckGo/FS) → Observation → Response.
4.  **Response Delivery**: JSON payload returning AI content + tool execution metadata.
5.  **Persistence**: Conversations are saved to `localStorage` on the client.

## Memory & State
- **Session Memory**: In-memory `ConversationBufferMemory` on the backend (cleared on server restart or via `/v1/memory/clear`).
- **History Persistence**: Saved across browser sessions via `gsd-conversations` in `localStorage`.
- **Workspace State**: Persistent files in `backend/workspace/`.

## API Points
- `GET /health`: Diagnostic endpoint for frontend connection status.
- `POST /v1/chat`: Main AI reasoning entry point.
- `POST /v1/memory/clear`: Explicit memory reset.

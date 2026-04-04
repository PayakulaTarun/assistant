# Personal AI Operator

## What This Is
A production-grade, multimodal Personal AI Operator built with React (Vite + TailwindCSS v4) frontend and FastAPI (Python) backend powered by Google Gemini 1.5 Flash. It is a chat-first interface where a user can converse with an autonomous AI agent that has access to tools (web search, file system). The UI features a premium glassmorphism dark-mode design.

## Core Value
Give a solo developer or power user a personal AI operator they can talk to naturally — one that can think, search, manage files, and remember context across the session — all with a beautiful, production-quality interface.

## Tech Stack
- **Frontend:** React 19 + Vite 8 + TailwindCSS v4 + framer-motion + lucide-react
- **Backend:** FastAPI + Python 3.12 + LangChain + Google Gemini 1.5 Flash
- **Agent:** LangChain ReAct agent with ConversationBufferMemory
- **Tools:** Web search (simulated/DuckDuckGo), local file system management
- **Dev:** CORS enabled, hot-reload both sides

## Current State (Brownfield)
- Backend: `backend/main.py` — FastAPI server with `/v1/chat` endpoint, Gemini LLM, ReAct agent, image support. `backend/tools.py` — search and file tools. Missing: proper error handling, streaming, status endpoints.
- Frontend: `frontend/src/App.jsx` — full chat UI with sidebar, message list, image upload, tool status panel. Missing: conversation history persistence, settings panel, proper error states, loading skeletons.
- Both services functional but not polished to production level.

## Requirements

### Validated (Existing)
- ✓ FastAPI backend with `/v1/chat` POST endpoint
- ✓ Google Gemini 1.5 Flash LLM integration via LangChain
- ✓ ReAct agent with tool calling (search + file management)
- ✓ ConversationBufferMemory for session context
- ✓ Image/multimodal input support (base64)
- ✓ React chat UI with glassmorphism dark-mode design
- ✓ Framer-motion message animations
- ✓ Image attachment in chat input
- ✓ Left sidebar navigation + right status panel

### Active
- [ ] Markdown rendering in assistant messages (code blocks, bold, lists)
- [ ] Real web search via DuckDuckGo or Tavily
- [ ] Conversation persistence (localStorage or IndexedDB)
- [ ] New conversation / clear chat button
- [ ] Typing indicator polish (animated dots)
- [ ] Settings panel (model temperature, system prompt override)
- [ ] Copy message button on hover
- [ ] Responsive mobile layout
- [ ] Backend health check endpoint + frontend connection status indicator
- [ ] Error boundary + graceful degradation when backend offline
- [ ] Tool execution status shown in chat (which tool was called)
- [ ] `.env.example` file for easy onboarding
- [ ] Production-ready README with setup instructions

### Out of Scope (v1)
- Voice input transcription — complex, saves for v2
- Real Google Calendar / Gmail integration — OAuth required, v2
- User accounts / multi-user — single-user MVP first
- Real-time streaming responses — adds complexity, v2
- Docker deployment — v2 after core is solid

## Key Decisions

| Decision | Rationale | Outcome |
|---|---|---|
| Gemini 1.5 Flash | Fast, cheap, multimodal, API key already present | Active |
| LangChain ReAct agent | Standard pattern, good tooling, memory built-in | Active |
| TailwindCSS v4 | Bleeding edge, @theme tokens, project already uses it | Active |
| No auth layer | Single-user local tool, complexity not warranted for MVP | Active |
| localStorage for persistence | Simple, zero backend changes needed | Active |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition:** requirements move between sections, decisions get logged.
**After milestone:** full review, core value check.

---
*Last updated: 2026-04-04 after initialization*

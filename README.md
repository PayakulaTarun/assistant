# Personal AI Operator 🤖

A **production-grade, multimodal Personal AI Operator** powered by Google Gemini 1.5 Flash. Chat with an autonomous AI agent that can search the web, manage files, analyze images, and remember your conversation — all inside a premium glassmorphism dark-mode interface.

---

## ✨ Features

- 🧠 **Autonomous AI Agent** — LangChain ReAct agent with tool-calling
- 🔍 **Real Web Search** — DuckDuckGo (no API key required)
- 📁 **File Management** — Sandboxed workspace read/write/delete
- 🖼️ **Multimodal** — Attach and analyze images in chat
- 💬 **Conversation Persistence** — History saved in localStorage
- 📝 **Markdown Rendering** — Full GFM markdown + syntax-highlighted code
- 🔌 **Connection Status** — Live backend health monitoring
- ⚙️ **Settings Panel** — System prompt, temperature, model selection
- 📱 **Responsive Design** — Collapsible sidebar, mobile-friendly
- ⌨️ **Keyboard Shortcuts** — `Cmd/Ctrl+K` to focus input

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.12+
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd assistant
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure API key
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

# Start backend
python main.py
# → Running on http://localhost:8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# → Running on http://localhost:5173
```

### 4. Open the app

Navigate to **http://localhost:5173** 🎉

---

## 🏗️ Architecture

```
assistant/
├── backend/
│   ├── main.py          # FastAPI server + LangChain agent
│   ├── tools.py         # Web search + file management tools
│   ├── requirements.txt
│   ├── .env             # Your secrets (gitignored)
│   └── .env.example     # Template
├── frontend/
│   ├── src/
│   │   ├── App.jsx      # Main chat interface (all components)
│   │   └── index.css    # TailwindCSS v4 + custom utilities
│   └── package.json
└── .planning/           # GSD project planning docs
```

**Backend — FastAPI + LangChain**
- `POST /v1/chat` — Main chat endpoint, returns AI response + tool calls
- `GET /health` — Connection status (polled by frontend every 10s)
- `GET /v1/tools` — List available tools
- `POST /v1/memory/clear` — Reset conversation memory

**Frontend — React 19 + Vite + TailwindCSS v4**
- Glassmorphism dark-mode design
- `react-markdown` + `rehype-highlight` for rich message rendering
- `framer-motion` for animations
- localStorage for conversation persistence

---

## 🛠️ Configuration

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_API_KEY` | ✅ | Google AI Studio API key |

### Frontend Settings (in-app)

Open the ⚙️ settings panel to configure:
- **System Prompt** — Override the AI's default behavior
- **Temperature** — Control creativity (0 = precise, 1 = creative)
- **Model** — Choose between Gemini Flash, Pro, etc.

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TailwindCSS v4 |
| Animations | Framer Motion |
| Markdown | react-markdown + rehype-highlight |
| Backend | FastAPI, Python 3.12 |
| AI | Google Gemini 1.5 Flash via LangChain |
| Agent | LangChain ReAct + ConversationBufferMemory |
| Search | DuckDuckGo Search |
| Icons | Lucide React |

---

## 🔑 Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl + K` | Focus message input |
| `Enter` | Send message |
| `Shift + Enter` | New line in message |

---

## 🗺️ Roadmap (v2)

- [ ] Streaming responses (SSE)
- [ ] Voice input transcription (Whisper)
- [ ] Google Calendar / Gmail OAuth
- [ ] Docker deployment
- [ ] Multi-user support

---

## 📄 License

MIT
# assistant

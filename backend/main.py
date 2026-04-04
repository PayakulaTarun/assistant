from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
import time
import uvicorn
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Personal AI Operator API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────
# LangChain + Gemini setup
# ─────────────────────────────────────────
from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.agents import AgentExecutor, create_react_agent
from langchain import hub
from langchain.memory import ConversationBufferMemory
from tools import CORE_TOOLS
import base64

_google_api_key = os.getenv("GOOGLE_API_KEY")

def _make_llm(model: str = "gemini-1.5-flash-latest", temperature: float = 0.7):
    return ChatGoogleGenerativeAI(
        model=model,
        temperature=temperature,
        google_api_key=_google_api_key or "",
        convert_system_message_to_human=True,
    )

# Global agent (lazy-initialized per request for flexibility)
_memory = ConversationBufferMemory(memory_key="chat_history", return_messages=True)
_prompt = hub.pull("hwchase17/react-chat")

def _make_agent_executor(model: str = "gemini-1.5-flash-latest") -> AgentExecutor:
    llm = _make_llm(model)
    agent = create_react_agent(llm, CORE_TOOLS, _prompt)
    return AgentExecutor(
        agent=agent,
        tools=CORE_TOOLS,
        memory=_memory,
        verbose=True,
        handle_parsing_errors=True,
        max_iterations=6,
        early_stopping_method="generate",
    )

_agent_executor: Optional[AgentExecutor] = None
_server_start = time.time()

# ─────────────────────────────────────────
# Models
# ─────────────────────────────────────────
class Message(BaseModel):
    role: str
    content: str
    image_data: Optional[str] = None

class ChatRequest(BaseModel):
    messages: List[Message]
    stream: bool = False
    model: str = "gemini-1.5-flash-latest"

class ToolCall(BaseModel):
    name: str
    input: str
    output: str

class ChatResponse(BaseModel):
    id: str
    role: str
    content: str
    latency_ms: float
    tools: List[ToolCall] = []

# ─────────────────────────────────────────
# Routes
# ─────────────────────────────────────────
@app.get("/")
def read_root():
    return {"status": "operational", "version": "1.0.0"}

@app.get("/health")
def health_check():
    """Frontend polls this to show connection status."""
    uptime = time.time() - _server_start
    return {
        "status": "healthy",
        "uptime_seconds": round(uptime, 1),
        "api_key_configured": bool(_google_api_key),
        "tools": [
            {"name": "search_the_web", "status": "active", "engine": "DuckDuckGo"},
            {"name": "manage_local_files", "status": "active", "sandbox": "workspace/"},
        ],
        "model": "gemini-1.5-flash-latest",
    }

@app.post("/v1/chat", response_model=ChatResponse)
async def chat_interaction(request: ChatRequest):
    global _agent_executor
    start_time = time.time()

    if not _google_api_key:
        return ChatResponse(
            id="error", role="assistant",
            content="⚠️ **API Key missing.** Set `GOOGLE_API_KEY` in `backend/.env`.",
            latency_ms=0
        )

    last_msg = request.messages[-1]
    user_input = last_msg.content
    image_data = last_msg.image_data

    tool_calls: List[ToolCall] = []

    try:
        # Handle multimodal (image) — route directly to LLM
        if image_data:
            if "," in image_data:
                image_data = image_data.split(",")[1]
            content = []
            if user_input:
                content.append({"type": "text", "text": user_input})
            content.append({
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{image_data}"}
            })
            llm = _make_llm(request.model)
            response = llm.invoke([HumanMessage(content=content)])
            ai_response = response.content

        else:
            # Use agent executor (with tool tracking)
            if _agent_executor is None:
                _agent_executor = _make_agent_executor(request.model)

            # Intercept tool calls via callbacks
            from langchain.callbacks.base import BaseCallbackHandler

            class ToolTracker(BaseCallbackHandler):
                def __init__(self):
                    self.calls: List[ToolCall] = []
                    self._current_tool = None
                    self._current_input = None

                def on_tool_start(self, serialized, input_str, **kwargs):
                    self._current_tool = serialized.get("name", "unknown")
                    self._current_input = str(input_str)[:200]

                def on_tool_end(self, output, **kwargs):
                    if self._current_tool:
                        self.calls.append(ToolCall(
                            name=self._current_tool,
                            input=self._current_input or "",
                            output=str(output)[:500],
                        ))
                        self._current_tool = None
                        self._current_input = None

            tracker = ToolTracker()
            result = _agent_executor.invoke(
                {"input": user_input},
                config={"callbacks": [tracker]}
            )
            ai_response = result.get("output", "I couldn't generate a response.")
            tool_calls = tracker.calls

    except Exception as e:
        print(f"Agent Error: {e}")
        ai_response = f"⚠️ I encountered an error: `{str(e)[:200]}`\n\nPlease try rephrasing or check the backend logs."

    return ChatResponse(
        id=f"chat_{int(time.time() * 1000)}",
        role="assistant",
        content=ai_response,
        latency_ms=round((time.time() - start_time) * 1000, 1),
        tools=tool_calls,
    )

@app.get("/v1/tools")
def list_tools():
    return {
        "tools": [
            {"name": t.name, "description": t.description, "status": "active"}
            for t in CORE_TOOLS
        ]
    }

@app.post("/v1/memory/clear")
def clear_memory():
    """Clear the conversation memory (start fresh)."""
    global _memory, _agent_executor
    _memory.clear()
    _agent_executor = None
    return {"status": "cleared"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
import time
import uvicorn
import os
import logging
from threading import Lock
from pathlib import Path
from dotenv import load_dotenv

# Setup unified logging for RALPH loop compliance
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("backend")

# Ensure .env is loaded strictly from current directory
BASE_DIR = Path(__file__).parent.resolve()
load_dotenv(BASE_DIR / ".env")

app = FastAPI(title="Personal AI Operator API", version="2.0.0")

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

_google_api_keys = [k for k in [os.getenv("GOOGLE_API_KEY"), os.getenv("GOOGLE_API_KEY_2")] if k]
_current_key_index = 0

def _get_active_key():
    return _google_api_keys[_current_key_index] if _google_api_keys else None

def _rotate_keys():
    global _current_key_index, _agent_executor
    if len(_google_api_keys) > 1:
        _current_key_index = (_current_key_index + 1) % len(_google_api_keys)
        logger.warning(f"🔄 QUOTA EXHAUSTED: Failing over to API key index: {_current_key_index}")
        _agent_executor = None # Force re-init with new key
        return True
    return False

# Startup validation (REQ-2.7)
@app.on_event("startup")
async def startup_event():
    logger.info("Initializing Personal AI Operator v2.0...")
    if not _google_api_keys:
        logger.error("No valid GOOGLE_API_KEY found in .env!")
    else:
        logger.info(f"Loaded {len(_google_api_keys)} API keys for rotation support.")

def _make_llm(model: str = "gemini-1.5-flash", temperature: float = 0.7):
    active_key = _get_active_key()
    # Normalize model name for safety
    target_model = model if model and "gemini" in model.lower() else "gemini-1.5-flash"
    
    return ChatGoogleGenerativeAI(
        model=target_model,
        temperature=temperature,
        google_api_key=active_key or "",
        convert_system_message_to_human=True,
    )

# Global singleton storage with Lock for thread safety (REQ-2.3)
_agent_executor: Optional[AgentExecutor] = None
_current_model: Optional[str] = None
_agent_lock = Lock()
_memory = ConversationBufferMemory(memory_key="chat_history", return_messages=True)
_prompt = hub.pull("hwchase17/react-chat")
_server_start = time.time()

def get_agent_executor(model: str = "gemini-1.5-flash") -> AgentExecutor:
    global _agent_executor, _current_model
    
    # Safe model name mapping (REQ-2.4 backup)
    if "latest" in model.lower():
        model = model.replace("-latest", "")
    
    with _agent_lock:
        try:
            # Recreate if missing OR if model has changed
            if _agent_executor is None or _current_model != model:
                logger.info(f"Re-initializing AgentExecutor with model: {model}")
                llm = _make_llm(model)
                agent = create_react_agent(llm, CORE_TOOLS, _prompt)
                _agent_executor = AgentExecutor(
                    agent=agent,
                    tools=CORE_TOOLS,
                    memory=_memory,
                    verbose=True,
                    handle_parsing_errors=True,
                    max_iterations=6,
                    early_stopping_method="generate",
                )
                _current_model = model
        except Exception as e:
            logger.error(f"Failed to initialize AgentExecutor: {e}")
            raise HTTPException(status_code=500, detail="Failed to initialize AI agent.")

    return _agent_executor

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
    model: str = "gemini-2.5-flash"
    system_prompt: Optional[str] = None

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
# Diagnostic Routes (REQ-2.5 Compliance)
# ─────────────────────────────────────────
@app.get("/")
def read_root():
    return {"status": "operational", "version": "2.0.0"}

@app.get("/health")
def health_check():
    uptime = time.time() - _server_start
    active_m = "not_init"
    if _agent_executor:
        try:
            # Re-verify the access path for model_name
            active_m = getattr(_agent_executor.agent.llm, "model_name", "unknown")
        except:
            active_m = "init_but_limited"
            
    return {
        "status": "healthy",
        "uptime_seconds": round(uptime, 1),
        "api_key_configured": bool(_google_api_keys),
        "active_model": active_m,
        "tools": [
            {"name": t.name, "status": "active"} for t in CORE_TOOLS
        ],
    }

@app.post("/v1/chat", response_model=ChatResponse)
async def chat_interaction(request: ChatRequest):
    start_time = time.time()
    
    if not _google_api_keys:
        logger.warning("Rejecting chat request: No GOOGLE_API_KEY configured.")
        return ChatResponse(
            id="error", role="assistant",
            content="⚠️ **API Key missing.** Please check your `backend/.env` configuration.",
            latency_ms=0
        )

    last_msg = request.messages[-1]
    input_text = last_msg.content
    if request.system_prompt:
        input_text = f"System Context / Instructions:\n{request.system_prompt}\n\nUser Input:\n{input_text}"

    image_data = last_msg.image_data
    tool_calls: List[ToolCall] = []

    logger.info(f"Chat request via model: {request.model} (input length: {len(input_text)})")

    # Retry loop for failover (Max retries = number of keys)
    for attempt in range(len(_google_api_keys) or 1):
        try:
            # Multimodal bypass for direct vision analysis
            if image_data:
                logger.info("Direct Vision (Multimodal) routing invoked.")
                if "," in image_data:
                    image_data = image_data.split(",")[1]
                
                payload = []
                if input_text:
                    payload.append({"type": "text", "text": input_text})
                payload.append({
                    "type": "image_url",
                    "image_url": {"url": f"data:image/jpeg;base64,{image_data}"}
                })
                
                response = _make_llm(request.model).invoke([HumanMessage(content=payload)])
                ai_response = response.content

            else:
                # Persistent agent reasoning loop
                agent = get_agent_executor(request.model)

                # Tool tracking callback (REQ-2.2 for observability)
                from langchain.callbacks.base import BaseCallbackHandler
                class ToolTracker(BaseCallbackHandler):
                    def __init__(self):
                        self.calls: List[ToolCall] = []
                        self._current_tool = None
                        self._current_input = None

                    def on_tool_start(self, serialized, input_str, **kwargs):
                        self._current_tool = serialized.get("name", "unknown")
                        self._current_input = str(input_str)[:200]
                        logger.info(f"Tool Execute: {self._current_tool}")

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
                result = await agent.ainvoke(
                    {"input": input_text},
                    config={"callbacks": [tracker]}
                )
                ai_response = result.get("output", "I encountered an error generating a response.")
                tool_calls = tracker.calls
            
            # If we reached here without exception, break the retry loop
            break

        except Exception as e:
            err_str = str(e)
            if "429" in err_str or "quota" in err_str.lower():
                if _rotate_keys():
                    logger.info("Retrying with new key...")
                    continue # Try next key
            
            logger.error(f"Runtime Error: {e}", exc_info=True)
            ai_response = f"⚠️ System encountered a runtime exception: `{err_str[:200]}`"
            break # Permanent error or no more keys

    latency = round((time.time() - start_time) * 1000, 1)
    logger.info(f"Response generated in {latency}ms")

    return ChatResponse(
        id=f"chat_{int(time.time() * 1000)}",
        role="assistant",
        content=ai_response,
        latency_ms=latency,
        tools=tool_calls,
    )

@app.post("/v1/memory/clear")
def clear_memory():
    """Clear the conversation memory explicitly (REQ-2.8 companion)."""
    global _memory, _agent_executor
    with _agent_lock:
        logger.info("Clearing conversation memory singleton.")
        _memory.clear()
        _agent_executor = None
    return {"status": "memory_cleared"}

if __name__ == "__main__":
    os.environ.setdefault("LANGCHAIN_TRACING_V2", "false")
    PORT = int(os.getenv("PORT", 8000))
    logger.info(f"Service starting on 0.0.0.0:{PORT}")
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)

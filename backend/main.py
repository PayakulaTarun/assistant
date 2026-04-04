from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import time
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Personal AI Operator API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from langchain_core.messages import HumanMessage
import base64

class Message(BaseModel):
    role: str
    content: str
    image_data: Optional[str] = None

class ChatRequest(BaseModel):
    messages: List[Message]
    stream: bool = False

class ChatResponse(BaseModel):
    id: str
    role: str
    content: str
    latency_ms: float

@app.get("/")
def read_root():
    return {"status": "operational", "version": "1.0.0-alpha"}

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.agents import AgentExecutor, create_react_agent
from langchain import hub
from langchain.memory import ConversationBufferMemory
from tools import CORE_TOOLS
import os
from dotenv import load_dotenv

# Load secret environment variables
load_dotenv()

# Setup Google Gemini Model
llm = ChatGoogleGenerativeAI(
    model="gemini-1.5-flash-latest", 
    temperature=0.7, 
    google_api_key=os.getenv("GOOGLE_API_KEY", "optional-mock-key")
)

# Initialize Conversation Memory
memory = ConversationBufferMemory(memory_key="chat_history", return_messages=True)

# Define the Cognitive Agent using the new recommended pattern
prompt = hub.pull("hwchase17/react-chat")
agent = create_react_agent(llm, CORE_TOOLS, prompt)

# Create the Executor
agent_executor = AgentExecutor(
    agent=agent, 
    tools=CORE_TOOLS, 
    memory=memory, 
    verbose=True, 
    handle_parsing_errors=True
)

@app.post("/v1/chat", response_model=ChatResponse)
async def chat_interaction(request: ChatRequest):
    start_time = time.time()
    
    last_msg = request.messages[-1]
    user_input = last_msg.content
    image_data = last_msg.image_data
    
    try:
        if os.getenv("GOOGLE_API_KEY") is None:
            return ChatResponse(
                id="error", role="assistant", content="Please add GOOGLE_API_KEY.", latency_ms=0
            )

        # Build Multimodal Message
        content = []
        if user_input:
            content.append({"type": "text", "text": user_input})
        
        if image_data:
            # Extract base64 part
            if "," in image_data:
                image_data = image_data.split(",")[1]
            content.append({
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{image_data}"}
            })

        # Process with Agent Executor or LLM directly for vision
        if image_data:
            response = llm.invoke([HumanMessage(content=content)])
            ai_response = response.content
        else:
            # Use the modern executor
            result = agent_executor.invoke({"input": user_input})
            ai_response = result["output"]
            
    except Exception as e:
        print(f"Agent Error: {e}")
        ai_response = f"I'm experiencing a cognitive stall: {str(e)[:100]}"
        
    return ChatResponse(
        id=f"chat_{int(time.time())}",
        role="assistant",
        content=ai_response,
        latency_ms=(time.time() - start_time) * 1000
    )

@app.get("/v1/tools")
def list_tools():
    return {
        "tools": [
            {"name": "WebSearch", "status": "active"},
            {"name": "GoogleCalendar", "status": "active"},
            {"name": "Gmail", "status": "pending"},
            {"name": "Terminal", "status": "active"}
        ]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

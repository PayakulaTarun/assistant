import logging
from pydantic import BaseModel, Field
from typing import List

from langchain_google_genai import ChatGoogleGenerativeAI
from operator_core.brain.router import BASE_DIR
from dotenv import load_dotenv
import os

logger = logging.getLogger("execution.task_planner")

load_dotenv(BASE_DIR / "backend" / ".env")

class TaskStep(BaseModel):
    step_id: int = Field(description="Sequential identifier for this step")
    tool: str = Field(description="The internal tool to use: 'CommandRunner', 'FileManager', 'EmailAgent', 'CodeScaffold'")
    action: str = Field(description="A specific, explicit command string, relative path, or textual instruction for the tool")
    description: str = Field(description="Why are we executing this step?")

class TaskDAG(BaseModel):
    steps: List[TaskStep] = Field(description="A sequential list of execution steps needed to fulfill the user's intent")

PLANNER_SYSTEM_PROMPT = """You are the JARVIS Execution Task Planner.
The Intent Router has dispatched a task to you. Break down the user's request into explicit execution tools.

Available Tools:
- 'CommandRunner': Executes bash terminal commands natively. Give the exact bash string in 'action'.
- 'FileManager': For reading or writing files natively. Give the path and context in 'action'.
- 'CodeScaffold': For utilizing the senior-fullstack logic array.

Do not try to accomplish everything in a single step if multiple granular steps provide more stability.
Ensure linear progression. 
"""

class TaskPlanner:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash", # Fixed model to flash to stay within API limits
            temperature=0.2,
            google_api_key=self.api_key or ""
        )
        self.planner_llm = self.llm.with_structured_output(TaskDAG)
        
    def generate_plan(self, intent: str, user_query: str) -> list:
        """
        Creates an action plan DAG based on the intent.
        """
        logger.info(f"Generating execution DAG for Intent [{intent}]...")
        
        messages = [
            ("system", PLANNER_SYSTEM_PROMPT),
            ("human", f"Task Intent: {intent}\nRaw Request: '{user_query}'\nGenerate the execution steps.")
        ]
        
        try:
            result = self.planner_llm.invoke(messages)
            logger.info(f"Generated {len(result.steps)} steps for execution.")
            return result.steps
        except Exception as e:
            logger.error(f"Task Planning failed: {str(e)}")
            return []

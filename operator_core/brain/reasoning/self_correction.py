import os
import logging
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from operator_core.brain.router import BASE_DIR

logger = logging.getLogger("reasoning.self_correction")

load_dotenv(BASE_DIR / "backend" / ".env")

class CorrectiveAction(BaseModel):
    is_fixable: bool = Field(description="Can this error be resolved by modifying the plan or local state?")
    new_plan_adjustment: str = Field(description="The specific change needed to the task steps or terminal command to fix the issue.")
    explanation: str = Field(description="Why did the previous attempt fail and how does this fix it?")

SELF_CORRECTION_PROMPT = """You are the JARVIS Self-Correction Engine.
An execution step just failed. Your goal is to analyze the error and provide a fix.

CONTEXT:
- Execution Trace: {trace}
- Original Goal: {goal}
- Error Message: {error}

Analyze the stdout/stderr. If it's a missing dependency, suggest installing it. 
If it's a syntax error, provide the corrected code.
If the path doesn't exist, suggest creating it.
"""

class SelfCorrectionEngine:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.1,
            google_api_key=self.api_key or ""
        )
        self.correction_llm = self.llm.with_structured_output(CorrectiveAction)

    def analyze_failure(self, goal: str, trace: list, error: str) -> dict:
        """Analyzes a failure and returns a structured fix."""
        logger.info(f"Self-Correction: Analyzing failure for goal '{goal}'")
        
        messages = [
            ("system", SELF_CORRECTION_PROMPT.format(trace=trace, goal=goal, error=error)),
            ("human", "Generate a corrective action for the latest failure.")
        ]
        
        try:
            result = self.correction_llm.invoke(messages)
            return {
                "is_fixable": result.is_fixable,
                "adjustment": result.new_plan_adjustment,
                "reasoning": result.explanation
            }
        except Exception as e:
            logger.error(f"Self-Correction failed to run: {e}")
            return {"is_fixable": False, "reasoning": str(e)}

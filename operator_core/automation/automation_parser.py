import os
import logging
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from operator_core.brain.router import BASE_DIR

logger = logging.getLogger("automation.parser")

load_dotenv(BASE_DIR / "backend" / ".env")

class CronExpression(BaseModel):
    is_recurring: bool = Field(description="Is this task recurring or one-off?")
    extracted_time_cron: str = Field(description="Standard 5-part CRON string representing the scheduling rule. Leave empty if purely interval. Example: '0 18 * * *' for 6 PM daily.")
    interval_seconds: int = Field(description="If the user says 'in 15 seconds' or 'every 5 minutes', write the interval in seconds here if strict cron is inapplicable. Otherwise 0.")
    payload: str = Field(description="What should JARVIS do at this scheduled time?")

AUTOMATION_PROMPT = """You are the JARVIS Automation Extraction Engine.
A user has submitted a command that was categorized as an AUTOMATION intent. 
Your job is to read their input and extract the precise time triggers requested.

Translate their human language into a strict schedule and isolate the payload command they want executed.

Example mappings:
"Remind me to study at 6 PM daily":
- is_recurring: true
- extracted_time_cron: "0 18 * * *"
- interval_seconds: 0
- payload: "Trigger study reminder"

"Run the test script every 10 seconds":
- is_recurring: true
- extracted_time_cron: ""
- interval_seconds: 10
- payload: "Run the test script"
"""

class AutomationParser:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.0,
            google_api_key=self.api_key or ""
        )
        self.parser_llm = self.llm.with_structured_output(CronExpression)

    def extract_schedule(self, user_query: str) -> dict:
        """Parses raw text into scheduling structs."""
        logger.info(f"Extracting schedule data from: '{user_query}'")
        messages = [
            ("system", AUTOMATION_PROMPT),
            ("human", f"Parse this automation request: '{user_query}'")
        ]
        try:
            result = self.parser_llm.invoke(messages)
            return {
                "is_recurring": result.is_recurring,
                "cron": result.extracted_time_cron,
                "interval": result.interval_seconds,
                "payload": result.payload
            }
        except Exception as e:
            logger.error(f"Failed to parse schedule: {e}")
            return None

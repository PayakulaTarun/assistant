import os
import logging
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from operator_core.brain.prompts.intent_prompts import INTENT_CLASSIFICATION_SYSTEM_PROMPT, IntentClassification
from operator_core.memory.context_manager import ContextManager

logger = logging.getLogger("brain.router")

from pathlib import Path

# Load .env from backend directory
BASE_DIR = Path(__file__).parent.parent.parent
load_dotenv(BASE_DIR / "backend" / ".env")

class IntentRouter:
    def __init__(self, model_name="gemini-1.5-flash", temperature=0.1):
        """
        Initializes the IntentRouter using structured outputs for deterministic routing.
        """
        self.api_key = os.getenv("GOOGLE_API_KEY")
        if not self.api_key:
            logger.warning("GOOGLE_API_KEY is not set. Routing engine may fail.")

        self.llm = ChatGoogleGenerativeAI(
            model=model_name,
            temperature=temperature,
            google_api_key=self.api_key or ""
        )
        
        # We leverage LangChain's structured output capability to enforce JSON mapping
        self.classifier_llm = self.llm.with_structured_output(IntentClassification)
        self.context_mgr = ContextManager()

    def determine_intent(self, user_query: str) -> dict:
        """
        Takes raw user input and returns a dictionary with 'intent' and 'reasoning'.
        """
        logger.info(f"Agent Router determining intent for query: '{user_query}'")
        
        # Pull Persistent Memory
        memory_injection = self.context_mgr.bootstrap_context()
        combined_system_prompt = f"{INTENT_CLASSIFICATION_SYSTEM_PROMPT}\n\n{memory_injection}"
        
        # Combine the system instructions with the actual user query
        messages = [
            ("system", combined_system_prompt),
            ("human", f"Identify the intent for the following request: '{user_query}'")
        ]
        
        try:
            # We invoke the LLM forced to output our Pydantic model representation
            result = self.classifier_llm.invoke(messages)
            
            logger.info(f"Routed Intent: {result.intent}")
            logger.info(f"Router Reasoning: {result.reasoning}")
            
            return {
                "intent": result.intent,
                "reasoning": result.reasoning
            }
        except Exception as e:
            logger.error(f"Routing engine failed to classify intent: {str(e)}")
            # Fallback failsafe
            return {
                "intent": "GENERAL",
                "reasoning": f"Fallback error triggered due to LLM failure: {str(e)}"
            }

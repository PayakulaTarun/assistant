import logging
from operator_core.memory.long_term import LongTermMemory

logger = logging.getLogger("memory.context_manager")

class ContextManager:
    def __init__(self):
        self.ltm = LongTermMemory()
        
    def bootstrap_context(self) -> str:
        """
        Pulls all active profiles to provide system-level context string
        injection for the Intent Router or DAG Planner.
        """
        logger.info("Synthesizing system profile context...")
        entities = self.ltm.get_all_context()
        
        if not entities:
            return "No persistent memory context found for this user."
            
        context_string = "### PERSISTENT JARVIS BACKGROUND MEMORY ###\n"
        context_string += "You must use these facts exactly as they apply to the user's intent:\n"
        
        for k, v in entities.items():
            context_string += f"- {k.upper()}: {v}\n"
            
        return context_string
        
    def auto_extract_entities(self, llm_output: str):
        """
        A pseudo-agent flow could extract entities from conversations and call this 
        to seamlessly update memory in the background.
        """
        pass

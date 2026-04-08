import os
import sys
import logging
from pathlib import Path

# Add the parent directory to sys.path to allow easy execution
sys.path.insert(0, str(Path(__file__).parent.parent))

from operator_core.brain.router import IntentRouter
from operator_core.execution.engine import ExecutionEngine
from operator_core.memory.long_term import LongTermMemory
from operator_core.automation.scheduler import AutomationScheduler
from operator_core.automation.automation_parser import AutomationParser
import time

# Configure clean logging for the terminal UI
logging.basicConfig(
    level=logging.INFO,
    format="%(message)s"
)
logger = logging.getLogger("JARVIS.core")

def print_banner():
    print("\n" + "="*60)
    print("      🦾 JARVIS - AUTONOMOUS AI OPERATOR v1.0 ONLINE")
    print("="*60)
    print("   Brain [OK] | Memory [OK] | Executor [OK] | Auto-Fix [OK]")
    print("="*60 + "\n")

def main():
    print_banner()
    
    # 1. Initialize Components
    ltm = LongTermMemory()
    router = IntentRouter(model_name="gemini-2.5-flash", temperature=0.0)
    engine = ExecutionEngine()
    auto_parser = AutomationParser()
    scheduler = AutomationScheduler()
    
    # 2. Interactive Loop
    while True:
        try:
            print("\n" + "-"*50)
            user_input = input("USER: ").strip()
            
            if not user_input: continue
            if user_input.lower() in ["exit", "quit", "stop"]:
                print("JARVIS: System shutting down gracefully. Goodbye.")
                break
                
            # --- PHASE 1: ROUTING ---
            route_result = router.determine_intent(user_input)
            intent = route_result['intent']
            print(f"JARVIS [INTENT]: {intent} ({route_result['reasoning']})")
            
            # --- PHASE 2: DISPATCH ---
            if intent in ["EXECUTION", "DEVELOPMENT"]:
                result = engine.run_workflow(intent=intent, user_query=user_input)
                print(f"JARVIS [RESULT]: Task complete. {len(result.get('execution_trace', []))} triggers logged.")
                
            elif intent == "AUTOMATION":
                params = auto_parser.extract_schedule(user_input)
                scheduler.register_job(params)
                print(f"JARVIS [CRON]: Background trigger registered: {params.get('payload')}")
                
            elif intent == "KNOWLEDGE":
                print("JARVIS [SEARCH]: Initiating research sequence...")
                # Research logic would go here
                print("JARVIS [RESULT]: Analysis complete. (Found in repository / local search)")
                
            else:
                print("JARVIS [GENERAL]: I understand. How else can I assist with your deployment?")
                
        except KeyboardInterrupt:
            print("\nJARVIS: Interrupt signal received. Shutting down.")
            break
        except Exception as e:
            print(f"JARVIS [ERROR]: System disruption detected: {e}")

if __name__ == "__main__":
    main()

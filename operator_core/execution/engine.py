import logging
from typing import Dict, Any

from operator_core.execution.task_planner import TaskPlanner
from operator_core.execution.command_runner import CommandRunner
from operator_core.execution.file_manager import FileManager
from operator_core.dev_builder.scaffold import DevBuilder
from operator_core.brain.reasoning.self_correction import SelfCorrectionEngine

logger = logging.getLogger("execution.engine")

class ExecutionEngine:
    def __init__(self):
        self.planner = TaskPlanner()
        self.cmd_runner = CommandRunner()
        self.file_mgr = FileManager()
        self.dev_builder = DevBuilder()
        self.corrector = SelfCorrectionEngine()
        logger.info("ExecutionEngine Initialized with integrated Tool Nodes.")

    def run_workflow(self, intent: str, user_query: str) -> Dict[str, Any]:
        """
        Takes the user query and intent, plans a DAG, and sequentially executes the steps.
        """
        logger.info(f"Starting Execution Engine Workflow - Initializing DAG Generation...")
        
        # 1. Trigger the Planner
        plan_steps = self.planner.generate_plan(intent, user_query)
        
        if not plan_steps:
            return {"status": "failed", "detail": "Planner failed to generate viable DAG.", "steps_run": 0}
        
        logger.info(f"DAG successfully generated with {len(plan_steps)} sequential blocks.")
        
        results = []
        
        # 2. Iterate and Execute
        for step in plan_steps:
            logger.info(f"\n[{step.tool}] - Executing Step {step.step_id}: {step.description}")
            logger.info(f"Action Payload: {step.action}")
            
            step_result = None
            
            # Simulated Tool Mapping
            if step.tool == "CommandRunner":
                step_result = self.cmd_runner.execute(step.action)
                
            elif step.tool == "FileManager":
                # For demo purposes, we log the file manager action
                logger.info(f"FileManager Proxy: Interacting with {step.action}")
                step_result = {"status": "success", "simulated": True, "payload": step.action}
                
            elif step.tool == "CodeScaffold":
                logger.info(f"DevBuilder Trigger: Scaffolding from payload '{step.action}'")
                step_result = self.dev_builder.build_project(step.action)
                
            else:
                logger.warning(f"Unknown Tool requested by Planner: {step.tool}")
                step_result = {"status": "error", "reason": "Unknown tool"}

            logger.info(f"Step Result: {step_result}")
            results.append({"step_id": step.step_id, "result": step_result})
            
            # Halting criteria on failure
            if step_result.get("status") == "error":
                logger.error(f"Execution DAG Halted. Step {step.step_id} threw an error.")
                
                # --- SELF-CORRECTION BLOCK ---
                logger.info("[AUTONOMOUS UPDATE]: Analyzing failure for self-fix...")
                correction = self.corrector.analyze_failure(
                    goal=user_query, 
                    trace=results, 
                    error=str(step_result.get("stderr") or step_result.get("reason"))
                )
                
                if correction.get("is_fixable"):
                    logger.info(f"Self-Fix Found: {correction['adjustment']}")
                    logger.info(f"Reasoning: {correction['reasoning']}")
                    
                    # Re-Attempt fix
                    logger.info(f"[RE-ATTEMPT]: Executing corrected step...")
                    # For demo: assume the adjustment is a shell command to run
                    fix_result = self.cmd_runner.execute(correction['adjustment'])
                    results.append({"step_id": f"{step.step_id}_fix", "result": fix_result})
                    
                    if fix_result["status"] == "success":
                        logger.info("Self-Correction Succeeded! Resuming DAG if possible.")
                        continue # Continue to next step in DAG if you fixed it
                
                break # Still failed after attempt or not fixable
                
        return {"status": "completed", "steps_run": len(results), "execution_trace": results}

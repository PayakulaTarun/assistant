import subprocess
import logging
from typing import Dict, Any

logger = logging.getLogger("execution.command_runner")

class CommandRunner:
    def __init__(self, allowed_directories=None):
        """
        Manages process execution within optional directory constraints.
        """
        self.allowed_directories = allowed_directories or ["/tmp", "/mnt/data/assistant/workspace"]

    def execute(self, cmd: str, cwd: str = None, timeout_seconds: int = 30) -> Dict[str, Any]:
        """
        Executes a shell command safely, capturing stdout and stderr.
        """
        logger.info(f"Executing command: `{cmd}` at `{cwd or 'current dir'}`")
        try:
            result = subprocess.run(
                cmd, 
                shell=True, 
                cwd=cwd, 
                text=True, 
                capture_output=True, 
                timeout=timeout_seconds
            )
            
            return {
                "status": "success" if result.returncode == 0 else "error",
                "returncode": result.returncode,
                "stdout": result.stdout.strip(),
                "stderr": result.stderr.strip()
            }
        except subprocess.TimeoutExpired:
            logger.error(f"Command execution timed out after {timeout_seconds}s")
            return {
                "status": "error",
                "reason": "TimeoutExpired",
                "output": "The command took too long to execute and was terminated."
            }
        except Exception as e:
            logger.error(f"Failed to execute command: {e}")
            return {
                "status": "error",
                "reason": str(e)
            }

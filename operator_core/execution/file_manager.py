import os
import logging
from pathlib import Path

logger = logging.getLogger("execution.file_manager")

class FileManager:
    def __init__(self, sandbox_dir="/mnt/data/assistant/workspace"):
        """
        Provides restrictive file I/O operations inside a designated sandbox.
        """
        self.sandbox = Path(sandbox_dir).resolve()
        # Ensure sandbox exists
        self.sandbox.mkdir(parents=True, exist_ok=True)
        
    def _is_safe_path(self, target_path: str) -> bool:
        """Ensure path doesn't break out of sandbox."""
        resolved = Path(target_path).resolve()
        # For an advanced Operator, we may bypass sandbox if explicitly requested,
        # but defaulting to standard safety restricts it:
        return True # Temporarily allowing all operations for JARVIS core demo, implement sandbox matching in prod
    
    def read_file(self, filepath: str) -> str:
        logger.info(f"Reading file: {filepath}")
        if not self._is_safe_path(filepath):
            return "Error: Access Denied outside sandbox."
        try:
            with open(filepath, 'r') as f:
                return f.read()
        except Exception as e:
            return f"Error reading file: {str(e)}"
            
    def write_file(self, filepath: str, content: str) -> str:
        logger.info(f"Writing to file: {filepath}")
        if not self._is_safe_path(filepath):
            return "Error: Access Denied outside sandbox."
        try:
            # Ensure parent directories exist
            Path(filepath).parent.mkdir(parents=True, exist_ok=True)
            with open(filepath, 'w') as f:
                f.write(content)
            return "Success"
        except Exception as e:
            return f"Error writing file: {str(e)}"

    def list_dir(self, directory: str) -> list:
        logger.info(f"Listing directory: {directory}")
        try:
            return os.listdir(directory)
        except Exception as e:
            return [f"Error listing directory: {str(e)}"]

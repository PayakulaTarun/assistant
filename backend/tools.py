from langchain.tools import tool
import os
from typing import Optional
import time

@tool
def search_the_web(query: str):
    """Searches the web for information about a given query.
    Useful for answering current events or specific technical questions."""
    # Placeholder for DuckDuckGoSearchRun or Tavily
    print(f"DEBUG: Searching web for: {query}")
    time.sleep(1)
    return f"Search result for '{query}': This is a simulated search result for the Personal AI Operator MVP."

@tool
def manage_local_files(action: str, file_name: str, content: Optional[str] = None):
    """Manages files on the local filesystem. 
    Actions: 'read', 'write', 'delete'.
    Useful for saving logs, notes, or reading local configuration."""
    print(f"DEBUG: File System Action: {action} on {file_name}")
    
    # In a real production-grade system, this would be sandboxed.
    # For MVP, we use a controlled 'workspace' directory.
    workspace_dir = "./workspace"
    if not os.path.exists(workspace_dir):
        os.makedirs(workspace_dir)
        
    file_path = os.path.join(workspace_dir, file_name)
    
    if action == "write":
        with open(file_path, "w") as f:
            f.write(content or "")
        return f"Successfully wrote to {file_name}."
    elif action == "read":
        if os.path.exists(file_path):
            with open(file_path, "r") as f:
                return f.read()
        return f"File {file_name} not found."
    elif action == "delete":
        if os.path.exists(file_path):
            os.remove(file_path)
            return f"Deleted {file_name}."
        return f"File {file_name} not found."
    return "Invalid action."

# List of available tools
CORE_TOOLS = [search_the_web, manage_local_files]

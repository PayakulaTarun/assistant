from langchain.tools import tool
import os
from typing import Optional
import time

# ─────────────────────────────────────────
# Web Search — DuckDuckGo (no API key)
# ─────────────────────────────────────────
@tool
def search_the_web(query: str) -> str:
    """
    Searches the web for current information using DuckDuckGo.
    Use this for news, facts, documentation, or any real-world knowledge.
    Returns a summary of the top search results.
    """
    try:
        from duckduckgo_search import DDGS
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=5))
        if not results:
            return f"No results found for '{query}'."
        
        output = f"Search results for: {query}\n\n"
        for i, r in enumerate(results, 1):
            output += f"{i}. **{r.get('title', 'No title')}**\n"
            output += f"   {r.get('body', 'No description')}\n"
            output += f"   Source: {r.get('href', '')}\n\n"
        return output.strip()
    except Exception as e:
        return f"Search failed: {str(e)}. Falling back to cached knowledge."


# ─────────────────────────────────────────
# File System — Sandboxed workspace
# ─────────────────────────────────────────
WORKSPACE_DIR = os.path.join(os.path.dirname(__file__), "workspace")

@tool  
def manage_local_files(action: str, file_name: str, content: Optional[str] = None) -> str:
    """
    Manages files in the AI operator's sandboxed workspace directory.
    
    Actions:
    - 'write' — Create or overwrite a file (requires content)
    - 'read' — Read a file's contents
    - 'delete' — Delete a file
    - 'list' — List all files in workspace
    
    All files are restricted to the workspace/ directory for security.
    """
    os.makedirs(WORKSPACE_DIR, exist_ok=True)
    
    # Security: prevent path traversal
    safe_name = os.path.basename(file_name)
    file_path = os.path.join(WORKSPACE_DIR, safe_name)
    
    if action == "write":
        if content is None:
            return "Error: content is required for 'write' action."
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        return f"✓ Written {len(content)} chars to workspace/{safe_name}"
    
    elif action == "read":
        if not os.path.exists(file_path):
            return f"File '{safe_name}' not found in workspace. Use action='list' to see available files."
        with open(file_path, "r", encoding="utf-8") as f:
            text = f.read()
        return f"Contents of workspace/{safe_name}:\n\n{text}"
    
    elif action == "delete":
        if not os.path.exists(file_path):
            return f"File '{safe_name}' not found."
        os.remove(file_path)
        return f"✓ Deleted workspace/{safe_name}"
    
    elif action == "list":
        files = os.listdir(WORKSPACE_DIR) if os.path.exists(WORKSPACE_DIR) else []
        if not files:
            return "Workspace is empty. No files found."
        lines = [f"Files in workspace/ ({len(files)} total):"]
        for name in sorted(files):
            path = os.path.join(WORKSPACE_DIR, name)
            size = os.path.getsize(path)
            lines.append(f"  • {name} ({size} bytes)")
        return "\n".join(lines)
    
    return f"Unknown action '{action}'. Valid actions: write, read, delete, list"


# ─────────────────────────────────────────
# Tool Registry
# ─────────────────────────────────────────
CORE_TOOLS = [search_the_web, manage_local_files]

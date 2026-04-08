import logging
from pathlib import Path
from typing import Optional, Type
from pydantic import BaseModel, Field
from langchain.tools import tool

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("tools")

# ─────────────────────────────────────────
# Web Search — DuckDuckGo (no API key)
# ─────────────────────────────────────────
@tool
async def search_the_web(query: str) -> str:
    """
    Searches the web for current information using DuckDuckGo.
    Use this for news, facts, documentation, or any real-world knowledge.
    Returns a summary of the top search results.
    """
    logger.info(f"Agent executing async web search for query: {query}")
    try:
        from duckduckgo_search import DDGS
        # Note: DDGS itself is blocking in standard usage, 
        # but wrapping in async def helps with FastAPI concurrency.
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
        logger.error(f"Async Search failed: {e}")
        return f"Search Error: I couldn't reach the search engine ({str(e)}). Please try again in a few seconds."


# ─────────────────────────────────────────
# File System — Hardened workspace
# ─────────────────────────────────────────
# Use absolute path for workspace
BASE_DIR = Path(__file__).parent.resolve()
WORKSPACE_DIR = BASE_DIR / "workspace"

class FileActionInput(BaseModel):
    action: str = Field(description="Action to perform: 'write', 'read', 'delete', or 'list'")
    file_name: Optional[str] = Field(None, description="Name of the file (required for write/read/delete)")
    content: Optional[str] = Field(None, description="Content to be written (required for 'write')")

@tool(args_schema=FileActionInput)  
def manage_local_files(action: str, file_name: Optional[str] = None, content: Optional[str] = None) -> str:
    """
    Manages files in the AI operator's sandboxed workspace directory.
    Use 'list' to see files. 'write' to save data. 'read' to view data.
    """
    WORKSPACE_DIR.mkdir(exist_ok=True)
    logger.info(f"Agent performing file action: {action} on {file_name}")

    try:
        if action == "list":
            files = list(WORKSPACE_DIR.glob("*"))
            if not files:
                return "Workspace is empty. No files found."
            lines = [f"Files in workspace/ ({len(files)} total):"]
            for path in sorted(files):
                size = path.stat().st_size
                lines.append(f"  • {path.name} ({size} bytes)")
            return "\n".join(lines)

        if not file_name:
            return f"Error: 'file_name' is missing but required for action '{action}'."

        # Resolve target path and ensure it's within the sandbox
        target_path = (WORKSPACE_DIR / file_name).resolve()
        
        # Hardened check against path traversal
        if not target_path.is_relative_to(WORKSPACE_DIR) or ".." in file_name:
            logger.warning(f"BLOCKED: Invalid file path access outside of sandbox: {file_name}")
            return f"Access Denied: Path '{file_name}' attempts to escape the sandbox workspace/."

        if action == "write":
            if content is None:
                return "Error: content is required for 'write' action."
            target_path.write_text(content, encoding="utf-8")
            return f"✓ Written {len(content)} chars to workspace/{target_path.name}"
        
        elif action == "read":
            if not target_path.exists():
                return f"File '{target_path.name}' not found. Use 'list' to see available files."
            return f"Contents of workspace/{target_path.name}:\n\n{target_path.read_text(encoding='utf-8')}"
        
        elif action == "delete":
            if not target_path.exists():
                return f"File '{target_path.name}' not found."
            target_path.unlink()
            return f"✓ Deleted workspace/{target_path.name}"
        
        return f"Unknown action '{action}'. Valid actions: write, read, delete, list"

    except Exception as e:
        logger.error(f"File management error ({action}): {e}")
        return f"Error with file management ({action}): {str(e)}"


# ─────────────────────────────────────────
# Tool Registry
# ─────────────────────────────────────────
CORE_TOOLS = [search_the_web, manage_local_files]

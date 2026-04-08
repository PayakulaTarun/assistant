import os
import logging
from pydantic import BaseModel, Field
from typing import List, Dict
from pathlib import Path
from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from operator_core.brain.router import BASE_DIR

logger = logging.getLogger("dev_builder.scaffold")

load_dotenv(BASE_DIR / "backend" / ".env")

class FileArtifact(BaseModel):
    filepath: str = Field(description="Relative path from the project root for this file.")
    content: str = Field(description="The full code content of the file.")
    description: str = Field(description="Purpose of this specific file.")

class ProjectScaffold(BaseModel):
    project_name: str = Field(description="Name of the root project directory.")
    files: List[FileArtifact] = Field(description="List of all core files needed to build the initial working prototype.")

SCAFFOLD_PROMPT = """You are the JARVIS Senior Fullstack Dev Builder.
The user has requested to build a specific software project or application.
Your goal is to scaffold a production-ready, modular, and modern codebase.

Guidelines:
1. Favor FastAPI/Flask for Python backends and React/Next.js for frontends unless specified otherwise.
2. Ensure you include a README.md, requirements.txt or package.json, and the main application code.
3. Use clean, documented code and modern styling (Tailwind, etc.) for UI.
4. Separate concerns: keep logic, routes, and styles decoupled.

Generate the full set of files necessary to run a functional version of this project.
"""

class DevBuilder:
    def __init__(self, workspace_root="/mnt/data/assistant/workspace"):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.workspace = Path(workspace_root)
        self.workspace.mkdir(parents=True, exist_ok=True)
        
        # Use a high-capacity model for code generation
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash", # Using Flash for speed but Pro is better for complex code
            temperature=0.0,
            google_api_key=self.api_key or ""
        )
        self.scaffold_llm = self.llm.with_structured_output(ProjectScaffold)

    def build_project(self, user_query: str) -> Dict[str, str]:
        """Scaffolds a new project based on the user's description."""
        logger.info(f"DevBuilder: Scaffolding project from query '{user_query}'")
        
        messages = [
            ("system", SCAFFOLD_PROMPT),
            ("human", f"Build this project: '{user_query}'")
        ]
        
        try:
            result = self.scaffold_llm.invoke(messages)
            project_dir = self.workspace / result.project_name
            project_dir.mkdir(parents=True, exist_ok=True)
            
            summary = []
            for artifact in result.files:
                file_path = project_dir / artifact.filepath
                file_path.parent.mkdir(parents=True, exist_ok=True)
                
                with open(file_path, 'w') as f:
                    f.write(artifact.content)
                
                summary.append(f"Emitted: {artifact.filepath} ({artifact.description})")
            
            logger.info(f"Project '{result.project_name}' scaffolded with {len(result.files)} files.")
            return {
                "status": "success",
                "project_name": result.project_name,
                "project_path": str(project_dir),
                "artifacts": summary
            }
        except Exception as e:
            logger.error(f"DevBuilder failed: {e}")
            return {"status": "error", "reason": str(e)}

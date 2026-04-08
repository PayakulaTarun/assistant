import sqlite3
import json
import logging
from pathlib import Path

logger = logging.getLogger("memory.long_term")

class LongTermMemory:
    def __init__(self, db_path: str = "/mnt/data/assistant/operator_core/memory/jarvis_memory.db"):
        self.db_path = db_path
        self._initialize_db()

    def _initialize_db(self):
        """Creates the initial DB schema for persistent entity tracking."""
        try:
            # Ensure the directory exists
            Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    CREATE TABLE IF NOT EXISTS user_entities (
                        entity_key TEXT PRIMARY KEY,
                        entity_value TEXT,
                        context_tags TEXT,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                ''')
                conn.commit()
            logger.info(f"LongTermMemory verified at {self.db_path}")
        except Exception as e:
            logger.error(f"Failed to initialize memory DB: {e}")

    def upsert_entity(self, key: str, value: str, tags: list = None) -> bool:
        """Upsert a fundamental fact/entity about the user."""
        tags_str = json.dumps(tags) if tags else "[]"
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO user_entities (entity_key, entity_value, context_tags, updated_at) 
                    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
                    ON CONFLICT(entity_key) DO UPDATE SET 
                        entity_value=excluded.entity_value,
                        context_tags=excluded.context_tags,
                        updated_at=CURRENT_TIMESTAMP
                ''', (key.lower(), value, tags_str))
                conn.commit()
            logger.info(f"Memory mapped: [{key}] -> {value}")
            return True
        except Exception as e:
            logger.error(f"Memory upsert failure: {e}")
            return False

    def retrieve_entity(self, key: str) -> str:
        """Fetch a specific fact by index key."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('SELECT entity_value FROM user_entities WHERE entity_key=?', (key.lower(),))
                result = cursor.fetchone()
                return result[0] if result else None
        except Exception as e:
            logger.error(f"Memory retrieval failure: {e}")
            return None

    def get_all_context(self) -> dict:
        """Extracts the entire graph logic state into a dictionary for prompt building."""
        try:
            with sqlite3.connect(self.db_path) as conn:
                cursor = conn.cursor()
                cursor.execute('SELECT entity_key, entity_value FROM user_entities')
                rows = cursor.fetchall()
                return {row[0]: row[1] for row in rows}
        except Exception as e:
            logger.error(f"Memory context retrieval failure: {e}")
            return {}

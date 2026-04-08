#!/bin/bash

# --- JARVIS - AUTONOMOUS AI OPERATOR BOOTSTRAP ---

# 1. Clean up stale background processes
pkill -f "operator_core/main.py" 2>/dev/null

# 2. Get the current directory of the script
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

# 3. Environment Isolation
if [ -d "backend/venv" ]; then
    echo "[JARVIS] Sourcing Virtual Environment..."
    source backend/venv/bin/activate
else
    echo "[ERROR] Virtual Environment not found in backend/venv. Run setup first."
    exit 1
fi

# 4. Path Configuration
export PYTHONPATH=$PYTHONPATH:.

# 5. Booting the Main Brain
echo "[JARVIS] Intelligence Sequence Initiated..."
python3 operator_core/main.py

# 6. Keep Terminal Open on Exit
read -p "JARVIS: Shutdown complete. Press [Enter] to close terminal..."

#!/usr/bin/env python3
"""
Simple wrapper to run the ML forecast job
"""

import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent))

from forecast_job import main

if __name__ == "__main__":
    main()

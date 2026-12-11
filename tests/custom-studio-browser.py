"""Compatibility test entry point for the dedicated Studio V2 page."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('studio-v2-browser.py')),run_name='__main__')

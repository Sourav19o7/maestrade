#!/bin/sh
set -e
# Run the daily analysis once (best-effort — needs a valid LLM key), then serve
# whatever HTML/dashboard it produced. If the upstream exposes its own server,
# replace this with that command.
python main.py || echo "[daily-stock-analysis] analysis run finished or skipped"

# Serve the working dir (reports land here) as a simple static dashboard.
exec python -m http.server "${PORT:-8002}"

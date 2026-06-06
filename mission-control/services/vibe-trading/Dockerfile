# vibe-trading — HKUDS/Vibe-Trading. Installs the published package and serves
# its web UI on :8003.
FROM python:3.11-slim

ENV PORT=8003

RUN apt-get update \
  && apt-get install -y --no-install-recommends git \
  && rm -rf /var/lib/apt/lists/*

# Pin the package version — never float.
ARG VIBE_VERSION=
RUN pip install --no-cache-dir "vibe-trading-ai${VIBE_VERSION:+==${VIBE_VERSION}}"

EXPOSE 8003
# Native web server. (Also exposes MCP if you prefer: `vibe-trading mcp`.)
CMD ["sh", "-c", "vibe-trading serve --port ${PORT:-8003} --host 0.0.0.0"]

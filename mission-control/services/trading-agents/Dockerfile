# trading-agents — TauricResearch/TradingAgents. Clones at a pinned ref, installs
# the package, and exposes a thin web wrapper on :8001.
#
# NOTE: upstream is a LangGraph library + interactive CLI with NO web server, so
# we wrap TradingAgentsGraph in a minimal FastAPI app (wrapper.py). The hub
# health-checks and links to that wrapper.
FROM python:3.13-slim

ARG REPO_URL=https://github.com/TauricResearch/TradingAgents.git
# Pin to a real commit/tag for reproducibility — do not float on main in prod.
ARG REPO_REF=main
ENV PORT=8001

RUN apt-get update \
  && apt-get install -y --no-install-recommends git build-essential \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN git clone "${REPO_URL}" repo && cd repo && git checkout "${REPO_REF}"
# Upstream ships a pyproject.toml — install the package proper.
RUN pip install --no-cache-dir ./repo
RUN pip install --no-cache-dir fastapi "uvicorn[standard]"

COPY wrapper.py /app/wrapper.py
EXPOSE 8001
CMD ["sh", "-c", "uvicorn wrapper:app --host 0.0.0.0 --port ${PORT:-8001}"]

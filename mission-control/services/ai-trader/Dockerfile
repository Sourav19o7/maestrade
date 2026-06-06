# ai-trader — HKUDS/AI-Trader. Clones at a pinned ref and runs the FastAPI
# service on :8005. Background workers run via the compose command override.
FROM python:3.11-slim

ARG REPO_URL=https://github.com/HKUDS/AI-Trader.git
ARG REPO_REF=main
ENV PORT=8005

RUN apt-get update \
  && apt-get install -y --no-install-recommends git \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN git clone "${REPO_URL}" . && git checkout "${REPO_REF}"
RUN pip install --no-cache-dir -r requirements.txt || true
RUN pip install --no-cache-dir uvicorn fastapi

EXPOSE 8005
# Adjust the module path to the upstream's FastAPI app (e.g. app.main:app).
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8005}"]

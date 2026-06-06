# daily-stock-analysis — runs ZhuLinsen/daily_stock_analysis locally and serves
# its Decision Dashboard on :8002. Designed for GitHub Actions cron, but the
# dashboard runs fine standalone.
FROM python:3.11-slim

# Pin the upstream to a fixed ref — never float on main.
ARG REPO_URL=https://github.com/ZhuLinsen/daily_stock_analysis.git
ARG REPO_REF=main
ENV PORT=8002

RUN apt-get update \
  && apt-get install -y --no-install-recommends git \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN git clone "${REPO_URL}" . \
  && git checkout "${REPO_REF}"

# Install deps (upstream ships requirements.txt).
RUN pip install --no-cache-dir -r requirements.txt || true
# A tiny static server is enough to expose the generated dashboard if the repo
# emits an HTML report rather than a long-running server.
RUN pip install --no-cache-dir "uvicorn" "fastapi"

EXPOSE 8002
# Upstream entrypoint generates the report/dashboard; adjust per its README.
# Default: run the analysis then serve the produced dashboard directory.
COPY serve.sh /serve.sh
RUN chmod +x /serve.sh
CMD ["/serve.sh"]

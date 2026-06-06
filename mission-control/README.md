# Mission Control

A control panel that **explains** how six AI/agent repos work and **launches**
each one as its own independently-LLM'd orchestration. The hub never drives the
trading logic — it shows each repo's architecture diagram, health-checks each
running service, and links out to its native UI.

```
                 ┌──────────────────────────────┐
                 │            HUB (UI)           │  :3000
                 │  diagrams + status + launch   │
                 └───────────────┬──────────────┘
                                 │ /api/status (server-side health checks) :4000
   ┌──────────────┬─────────────┼──────────────┬──────────────┐
   ▼              ▼             ▼              ▼              ▼
 TradingAgents  daily_stock  Vibe-Trading  QuantDinger    AI-Trader
 :8001          :8002        :8003         :8004          :8005
 own LLM        own LLM      own LLM       own LLM        own LLM
```

`scientific-agent-skills` is a **skills library — no live UI**; it appears in the
hub for its architecture diagram only.

## Why a hub backend?

The browser can't health-check `http://localhost:800x` directly (CORS). So a tiny
**Express backend** (`hub/backend`) pings each service **server-side** and exposes:

- `GET /api/services` — the non-secret manifest (`hub/services.config.json`).
- `GET /api/status` — `{ id, status: up|down, latencyMs }` per service, polled
  every 15s by the frontend.

The backend never sees any provider API key — only the manifest.

## Quick start

```bash
cd mission-control

# 1. Configure each service's OWN LLM (independent keys + models):
for s in trading-agents daily-stock-analysis vibe-trading quantdinger ai-trader; do
  cp services/$s/.env.example services/$s/.env
done
# …edit each services/<name>/.env, add its key, pick its model.

# 2. Bring everything up. The hub comes up even if zero services do.
docker compose up --build

# 3. Open the hub:
open http://localhost:3000
```

### Run the hub alone (no Docker, for development)

```bash
# backend
cd hub/backend && npm install && npm start          # :4000
# frontend (new shell) — Vite proxies /api → :4000
cd hub/frontend && npm install && npm run dev        # :3000
```

The Fleet view will show every service as **down** until you start it — that's
expected and is the whole point of the status dots.

## Services & their LLM env vars

| Service | Port | LLM (example) | Key env var | Live UI |
|---|---|---|---|---|
| TradingAgents | 8001 | Anthropic · claude-opus-4-8 | `ANTHROPIC_API_KEY` | yes (wrapper) |
| daily_stock_analysis | 8002 | OpenAI · gpt-5.4 | `OPENAI_API_KEY` | yes |
| Vibe-Trading | 8003 | DeepSeek · deepseek-chat | `DEEPSEEK_API_KEY` | yes |
| QuantDinger | 8004 | Google · gemini-2.5-pro | `GOOGLE_API_KEY` | yes (own compose) |
| AI-Trader | 8005 | Anthropic · claude-sonnet-4-6 | `ANTHROPIC_API_KEY` | yes |
| scientific-agent-skills | — | n/a | — | **no — library only** |

Each `services/<name>/.env` is the **single, independent** place that service's
LLM is configured. They can all differ. The exact variable a repo reads varies —
see the comments in each `.env.example` and the upstream README.

## What's fully runnable here vs. scaffolded

Each `services/<name>/Dockerfile` clones or installs the upstream at a **pinned
ref** and runs its native server. The easiest two to run end-to-end are
**daily-stock-analysis** and **vibe-trading** — start there. The heavier
platforms are scaffolded to spec but expect tuning to each upstream's exact
entrypoint:

- **trading-agents** is a LangGraph *library/CLI* with no official server, so we
  wrap `TradingAgentsGraph` in a minimal FastAPI page (`wrapper.py`).
- **ai-trader** runs its FastAPI app — confirm the module path (`app.main:app`).
- **quantdinger** ships its own compose; `include:` it or use its GHCR image
  (see `services/quantdinger/README.md`).

In all cases the **hub renders regardless**, showing live status and the LLM
badge from the manifest.

## Disclaimer

Research / education only. Each upstream repo carries **its own license and its
own risks**. Everything runs in **paper / simulation** unless you knowingly
configure otherwise. **Not financial advice.** Never commit real API keys — only
`.env.example` files are tracked; real `.env` files are gitignored.

## Out of scope (intentionally not built)

- Any cross-service performance comparison or shared scoring — each orchestration
  here is **intentionally independent**.
- Real-money execution, committing secrets, or auto-provisioning paid API keys.

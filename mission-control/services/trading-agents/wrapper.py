"""Minimal web wrapper so the hub has a live UI/health endpoint on :8001.

TradingAgents ships as a LangGraph library + interactive CLI — it has NO web
server of its own. This thin FastAPI app gives the hub something to health-check
and link to, plus a Server-Sent-Events endpoint that streams the *real*
multi-agent debate node-by-node so the hub can light up its diagram live.

LLM provider/model come from this service's own env (see .env.example), so its
LLM is configured independently of every other service.
"""
import json
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse

app = FastAPI(title="TradingAgents")

# Allow the hub frontend (:3000) to open an EventSource against this service.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

PROVIDER = os.getenv("LLM_PROVIDER", "anthropic")
DEEP_MODEL = os.getenv("LLM_MODEL", "claude-opus-4-8")
QUICK_MODEL = os.getenv("LLM_QUICK_MODEL", DEEP_MODEL)


def build_config():
    """Copy the upstream default config and apply this service's LLM choices."""
    from tradingagents.default_config import DEFAULT_CONFIG

    config = dict(DEFAULT_CONFIG)
    config["llm_provider"] = PROVIDER
    config["deep_think_llm"] = DEEP_MODEL
    config["quick_think_llm"] = QUICK_MODEL
    # Only forward temperature when explicitly set. Newer models (e.g.
    # claude-opus-4-8) DEPRECATE temperature and 400 if it's sent, so the
    # default is to omit it (upstream default is None).
    temp = os.getenv("LLM_TEMPERATURE", "").strip()
    if temp:
        config["temperature"] = float(temp)
    # Optional knobs to keep a live demo shorter/cheaper.
    if os.getenv("LLM_MAX_DEBATE_ROUNDS"):
        config["max_debate_rounds"] = int(os.environ["LLM_MAX_DEBATE_ROUNDS"])
    if os.getenv("LLM_MAX_RISK_ROUNDS"):
        config["max_risk_discuss_rounds"] = int(os.environ["LLM_MAX_RISK_ROUNDS"])
    return config


# Map each diagram node id (from the hub's repos.ts) to a predicate + snippet
# extractor over the LangGraph state. A node is "done" once its output appears.
def _txt(v, n=320):
    s = (v or "").strip() if isinstance(v, str) else ""
    return s[:n] + ("…" if len(s) > n else "")


def _stage_views(state):
    inv = state.get("investment_debate_state") or {}
    risk = state.get("risk_debate_state") or {}
    # ordered list of (diagram_id, done?, snippet)
    return [
        ("ticker-date", True, f"{state.get('company_of_interest','?')} · {state.get('trade_date','?')}"),
        ("fundamentals", bool(state.get("fundamentals_report")), _txt(state.get("fundamentals_report"))),
        ("sentiment", bool(state.get("sentiment_report")), _txt(state.get("sentiment_report"))),
        ("news", bool(state.get("news_report")), _txt(state.get("news_report"))),
        ("technical", bool(state.get("market_report")), _txt(state.get("market_report"))),
        ("bull", bool(inv.get("bull_history")), _txt(inv.get("current_response") or inv.get("bull_history"))),
        ("bear", bool(inv.get("bear_history")), _txt(inv.get("current_response") or inv.get("bear_history"))),
        ("research-manager", bool(inv.get("judge_decision")), _txt(inv.get("judge_decision") or state.get("investment_plan"))),
        ("trader", bool(state.get("trader_investment_plan")), _txt(state.get("trader_investment_plan"))),
        ("aggressive", bool(risk.get("aggressive_history")), _txt(risk.get("current_aggressive_response") or risk.get("aggressive_history"))),
        ("neutral", bool(risk.get("neutral_history")), _txt(risk.get("current_neutral_response") or risk.get("neutral_history"))),
        ("conservative", bool(risk.get("conservative_history")), _txt(risk.get("current_conservative_response") or risk.get("conservative_history"))),
        ("portfolio", bool(risk.get("judge_decision") or state.get("final_trade_decision")), _txt(risk.get("judge_decision"))),
        ("exchange", bool(state.get("final_trade_decision")), _txt(state.get("final_trade_decision"))),
    ]


def _sse(event, payload):
    return f"event: {event}\ndata: {json.dumps(payload)}\n\n"


def _cost_summary(usage):
    """Sum token usage across all models and price it from env-set rates.

    Prices are NOT hardcoded — set PRICE_INPUT_PER_MTOK / PRICE_OUTPUT_PER_MTOK
    (USD per 1M tokens) to your provider's current rate. Without them we still
    report exact token counts and leave cost null.
    """
    tot_in = sum(int(m.get("input_tokens", 0)) for m in usage.values())
    tot_out = sum(int(m.get("output_tokens", 0)) for m in usage.values())
    p_in = float(os.getenv("PRICE_INPUT_PER_MTOK", "") or 0)
    p_out = float(os.getenv("PRICE_OUTPUT_PER_MTOK", "") or 0)
    cost = None
    if p_in or p_out:
        cost = round(tot_in / 1e6 * p_in + tot_out / 1e6 * p_out, 4)
    return {
        "usage": {"input_tokens": tot_in, "output_tokens": tot_out,
                  "by_model": usage},
        "cost_usd": cost,
        "price_basis": {"input_per_mtok": p_in or None,
                        "output_per_mtok": p_out or None},
    }


@app.get("/", response_class=HTMLResponse)
def index() -> str:
    return f"""
    <html><body style="font-family:system-ui;max-width:640px;margin:4rem auto;color:#18181b">
      <h1>TradingAgents</h1>
      <p>Multi-agent debate firm (LangGraph). LLM:
         <b>{PROVIDER} · {DEEP_MODEL}</b>.</p>
      <p>This repo is CLI-only upstream; this page is a thin wrapper so Mission
         Control can health-check, launch, and <i>live-stream</i> it.</p>
      <p>Endpoints:
        <code>GET /run?ticker=NVDA&amp;date=2026-01-15</code> (blocking JSON) ·
        <code>GET /run/stream?ticker=NVDA&amp;date=2026-01-15</code> (SSE).</p>
    </body></html>
    """


@app.get("/run")
def run(ticker: str = "NVDA", date: str = "2026-01-15"):
    try:
        from tradingagents.graph.trading_graph import TradingAgentsGraph

        graph = TradingAgentsGraph(debug=False, config=build_config())
        _, decision = graph.propagate(ticker, date)
        return {"ticker": ticker, "date": date, "decision": decision}
    except Exception as exc:  # noqa: BLE001
        return JSONResponse(status_code=500, content={"error": str(exc)})


@app.get("/run/stream")
def run_stream(ticker: str = "NVDA", date: str = "2026-01-15"):
    """Stream the real debate as it executes, one SSE event per stage."""

    def gen():
        from langchain_core.callbacks import get_usage_metadata_callback

        try:
            from tradingagents.graph.trading_graph import TradingAgentsGraph

            graph = TradingAgentsGraph(debug=True, config=build_config())
            yield _sse("start", {"ticker": ticker, "date": date,
                                 "provider": PROVIDER, "model": DEEP_MODEL})

            init = graph.propagator.create_initial_state(
                ticker, date,
                past_context=graph.memory_log.get_past_context(ticker),
                instrument_context=graph.resolve_instrument_context(ticker, "stock"),
            )
            args = graph.propagator.get_graph_args()

            done = set()
            final_state = {}
            # Aggregate token usage across EVERY LLM call in the flow.
            with get_usage_metadata_callback() as usage_cb:
                for chunk in graph.graph.stream(init, **args):
                    final_state = chunk  # stream_mode="values" → full state each step
                    for node_id, is_done, snippet in _stage_views(chunk):
                        if is_done and node_id not in done:
                            done.add(node_id)
                            yield _sse("node", {"id": node_id, "status": "done",
                                                "snippet": snippet})
                    frontier = next((n for n, d, _ in _stage_views(chunk) if not d), None)
                    if frontier:
                        yield _sse("active", {"id": frontier})
                usage = dict(usage_cb.usage_metadata)

            signal = None
            try:
                signal = graph.process_signal(final_state.get("final_trade_decision", ""))
            except Exception:  # noqa: BLE001
                pass
            yield _sse("done", {"signal": signal,
                                "decision": _txt(final_state.get("final_trade_decision"), 4000),
                                **_cost_summary(usage)})
        except Exception as exc:  # noqa: BLE001
            yield _sse("error", {"message": str(exc)})

    return StreamingResponse(gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache",
                                      "X-Accel-Buffering": "no"})

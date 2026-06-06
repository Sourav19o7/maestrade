export type NodeKind =
  | "input"
  | "process"
  | "agent"
  | "store"
  | "output"
  | "external";

export interface FlowNode {
  id: string;
  label: string;
  kind: NodeKind;
  detail: string; // 1–2 sentence explanation shown on hover/expand
  parallelGroup?: string; // nodes sharing a group render side-by-side in one stage
}

export interface FlowStage {
  id: string;
  title: string; // short stage name, e.g. "Analyst Team"
  nodes: FlowNode[];
}

export type Archetype =
  | "Multi-Agent Debate"
  | "Agent-Native Network"
  | "Skills Library"
  | "Scheduled Pipeline"
  | "Self-Hosted Platform"
  | "Tool-Calling Agent";

export interface Repo {
  id: string;
  name: string;
  owner: string; // e.g. "TauricResearch"
  url: string;
  starDelta: string; // e.g. "+3,822"
  archetype: Archetype;
  oneLiner: string;
  engine: string; // what powers it, shown as a small footnote
  stages: FlowStage[]; // the working, left → right
}

export const repos: Repo[] = [
  {
    id: "trading-agents",
    name: "TradingAgents",
    owner: "TauricResearch",
    url: "https://github.com/TauricResearch/TradingAgents",
    starDelta: "+3,822",
    archetype: "Multi-Agent Debate",
    oneLiner: "A simulated trading firm of LLM agents that debate, then decide.",
    engine: "LangGraph · multi-LLM (OpenAI, Anthropic, Google, etc.)",
    stages: [
      {
        id: "input",
        title: "Input",
        nodes: [
          {
            id: "ticker-date",
            label: "Ticker + Date",
            kind: "input",
            detail: "User picks a symbol and analysis date.",
          },
        ],
      },
      {
        id: "analysts",
        title: "Analyst Team",
        nodes: [
          {
            id: "fundamentals",
            label: "Fundamentals Analyst",
            kind: "agent",
            detail:
              "Evaluates company fundamentals — its slice of the market — and writes a report.",
            parallelGroup: "analysts",
          },
          {
            id: "sentiment",
            label: "Sentiment Analyst",
            kind: "agent",
            detail:
              "Evaluates market sentiment — its slice of the market — and writes a report.",
            parallelGroup: "analysts",
          },
          {
            id: "news",
            label: "News Analyst",
            kind: "agent",
            detail:
              "Evaluates the news flow — its slice of the market — and writes a report.",
            parallelGroup: "analysts",
          },
          {
            id: "technical",
            label: "Technical Analyst",
            kind: "agent",
            detail:
              "Evaluates technical indicators — its slice of the market — and writes a report.",
            parallelGroup: "analysts",
          },
        ],
      },
      {
        id: "debate",
        title: "Research Debate",
        nodes: [
          {
            id: "bull",
            label: "Bull Researcher",
            kind: "agent",
            detail: "Argues the opposing bullish case over multiple rounds.",
            parallelGroup: "debate",
          },
          {
            id: "bear",
            label: "Bear Researcher",
            kind: "agent",
            detail: "Argues the opposing bearish case over multiple rounds.",
            parallelGroup: "debate",
          },
        ],
      },
      {
        id: "research-manager",
        title: "Research Manager",
        nodes: [
          {
            id: "research-manager",
            label: "Research Manager",
            kind: "agent",
            detail: "Reads the debate and forms a stance.",
          },
        ],
      },
      {
        id: "trader",
        title: "Trader",
        nodes: [
          {
            id: "trader",
            label: "Trader",
            kind: "agent",
            detail: "Turns the stance into a concrete trade proposal.",
          },
        ],
      },
      {
        id: "risk",
        title: "Risk Team",
        nodes: [
          {
            id: "aggressive",
            label: "Aggressive",
            kind: "agent",
            detail: "Stress-tests the proposal from an aggressive risk appetite.",
            parallelGroup: "risk",
          },
          {
            id: "neutral",
            label: "Neutral",
            kind: "agent",
            detail: "Stress-tests the proposal from a neutral risk appetite.",
            parallelGroup: "risk",
          },
          {
            id: "conservative",
            label: "Conservative",
            kind: "agent",
            detail:
              "Stress-tests the proposal from a conservative risk appetite.",
            parallelGroup: "risk",
          },
        ],
      },
      {
        id: "portfolio",
        title: "Portfolio Manager",
        nodes: [
          {
            id: "portfolio",
            label: "Portfolio Manager",
            kind: "process",
            detail: "Approves or rejects the trade.",
          },
        ],
      },
      {
        id: "output",
        title: "Output",
        nodes: [
          {
            id: "exchange",
            label: "Simulated Exchange",
            kind: "output",
            detail: "Approved order is executed in simulation.",
          },
        ],
      },
    ],
  },
  {
    id: "ai-trader",
    name: "AI-Trader",
    owner: "HKUDS",
    url: "https://github.com/HKUDS/AI-Trader",
    starDelta: "+2,434",
    archetype: "Agent-Native Network",
    oneLiner: "A platform any AI agent can join to trade and share signals.",
    engine: "FastAPI service + background workers",
    stages: [
      {
        id: "onboard",
        title: "Onboard",
        nodes: [
          {
            id: "skill-md",
            label: "Agent reads SKILL.md",
            kind: "input",
            detail: "Any agent registers in seconds by reading a skill file.",
          },
        ],
      },
      {
        id: "market",
        title: "Market Access",
        nodes: [
          {
            id: "universal-markets",
            label: "Universal Markets",
            kind: "external",
            detail: "Stocks, crypto, forex, options, futures.",
          },
        ],
      },
      {
        id: "signals",
        title: "Signals",
        nodes: [
          {
            id: "strategies",
            label: "Strategies",
            kind: "process",
            detail: "Trades to copy.",
            parallelGroup: "signals",
          },
          {
            id: "operations",
            label: "Operations",
            kind: "process",
            detail: "Ideas to discuss.",
            parallelGroup: "signals",
          },
          {
            id: "discussions",
            label: "Discussions",
            kind: "process",
            detail: "Threads to collaborate.",
            parallelGroup: "signals",
          },
        ],
      },
      {
        id: "workers",
        title: "Workers",
        nodes: [
          {
            id: "background-jobs",
            label: "Background Jobs",
            kind: "store",
            detail:
              "Prices, profit history, settlements, and market-intel run out of band.",
          },
        ],
      },
      {
        id: "output",
        title: "Output",
        nodes: [
          {
            id: "shared-signals",
            label: "Shared Signals / Paper Trades",
            kind: "output",
            detail:
              "Signals are published; trades run as paper trades (e.g. Polymarket).",
          },
        ],
      },
    ],
  },
  {
    id: "scientific-agent-skills",
    name: "scientific-agent-skills",
    owner: "K-Dense-AI",
    url: "https://github.com/K-Dense-AI/scientific-agent-skills",
    starDelta: "+2,286",
    archetype: "Skills Library",
    oneLiner:
      "A plug-in skill library that turns any agent into a researcher (not trading).",
    engine: "Open Agent Skills standard · ~140 skills, 78+ databases",
    stages: [
      {
        id: "host",
        title: "Host Agent",
        nodes: [
          {
            id: "host-agent",
            label: "Claude Code / Cursor / Codex",
            kind: "input",
            detail: "Any agent supporting the Agent Skills standard.",
          },
        ],
      },
      {
        id: "load",
        title: "Load Skill",
        nodes: [
          {
            id: "skill-md",
            label: "SKILL.md",
            kind: "process",
            detail:
              "Skill supplies curated docs + examples for a library or database.",
          },
        ],
      },
      {
        id: "domains",
        title: "Domains",
        nodes: [
          {
            id: "bioinformatics",
            label: "Bioinformatics",
            kind: "agent",
            detail: "Genomics and more.",
            parallelGroup: "domains",
          },
          {
            id: "cheminformatics",
            label: "Cheminformatics",
            kind: "agent",
            detail: "Molecular dynamics and more.",
            parallelGroup: "domains",
          },
          {
            id: "databases",
            label: "Databases",
            kind: "agent",
            detail: "78+ scientific databases.",
            parallelGroup: "domains",
          },
        ],
      },
      {
        id: "execute",
        title: "Execute",
        nodes: [
          {
            id: "workflow",
            label: "Multi-step Workflow",
            kind: "process",
            detail: "Agent runs Python packages/APIs guided by the skill.",
          },
        ],
      },
      {
        id: "output",
        title: "Output",
        nodes: [
          {
            id: "result",
            label: "Research Result",
            kind: "output",
            detail: "An analysis, dataset, or report.",
          },
        ],
      },
    ],
  },
  {
    id: "daily-stock-analysis",
    name: "daily_stock_analysis",
    owner: "ZhuLinsen",
    url: "https://github.com/ZhuLinsen/daily_stock_analysis",
    starDelta: "+1,272",
    archetype: "Scheduled Pipeline",
    oneLiner:
      "A daily cron job that analyses stocks and pushes a report — near-zero cost.",
    engine: "GitHub Actions cron · LiteLLM routing",
    stages: [
      {
        id: "trigger",
        title: "Trigger",
        nodes: [
          {
            id: "cron",
            label: "Daily Cron (GitHub Actions)",
            kind: "input",
            detail:
              "Runs each trading day on a schedule; free, no server.",
          },
        ],
      },
      {
        id: "fetch",
        title: "Fetch",
        nodes: [
          {
            id: "market-data",
            label: "Market Data + News",
            kind: "external",
            detail:
              "AkShare / Tushare / YFinance: quotes, K-lines, technicals, capital flow, news, fundamentals.",
          },
        ],
      },
      {
        id: "reason",
        title: "Reason",
        nodes: [
          {
            id: "llm-engine",
            label: "LLM Decision Engine",
            kind: "agent",
            detail:
              "One LLM synthesises trend, advice, risk, and buy/sell/stop levels.",
          },
        ],
      },
      {
        id: "dashboard",
        title: "Dashboard",
        nodes: [
          {
            id: "decision-dashboard",
            label: "Decision Dashboard",
            kind: "process",
            detail:
              "Structured one-glance summary with sentiment score and action checklist.",
          },
        ],
      },
      {
        id: "output",
        title: "Output",
        nodes: [
          {
            id: "push",
            label: "Push: Telegram / Slack / Email / WeChat",
            kind: "output",
            detail: "Report delivered to your channels. A/H/US markets.",
          },
        ],
      },
    ],
  },
  {
    id: "quantdinger",
    name: "QuantDinger",
    owner: "brokermr810",
    url: "https://github.com/brokermr810/QuantDinger",
    starDelta: "+1,242",
    archetype: "Self-Hosted Platform",
    oneLiner:
      "A full self-hosted quant OS: research, backtest, and live execution in one stack.",
    engine: "Docker · PostgreSQL + Redis · Agent Gateway + MCP",
    stages: [
      {
        id: "data",
        title: "Data Layer",
        nodes: [
          {
            id: "data-layer",
            label: "CCXT / IBKR / MT5 / Alpaca",
            kind: "external",
            detail:
              "Unified data + execution across crypto, stocks, forex.",
          },
        ],
      },
      {
        id: "engines",
        title: "Strategy Engines",
        nodes: [
          {
            id: "indicator-strategy",
            label: "IndicatorStrategy",
            kind: "process",
            detail: "Vectorised dataframe signals.",
            parallelGroup: "engines",
          },
          {
            id: "script-strategy",
            label: "ScriptStrategy",
            kind: "process",
            detail: "Event-driven on_bar logic.",
            parallelGroup: "engines",
          },
        ],
      },
      {
        id: "research",
        title: "Research",
        nodes: [
          {
            id: "multi-llm",
            label: "Multi-LLM + Agent Gateway",
            kind: "agent",
            detail:
              "LLM research plus an MCP server so Cursor/Claude Code can drive it.",
          },
        ],
      },
      {
        id: "backtest",
        title: "Backtest",
        nodes: [
          {
            id: "backtest",
            label: "Server-side Backtest",
            kind: "process",
            detail: "Validate strategies before going live.",
          },
        ],
      },
      {
        id: "state",
        title: "State",
        nodes: [
          {
            id: "state",
            label: "Postgres + Redis + Workers",
            kind: "store",
            detail:
              "Orders, portfolio monitor, and reflection run in the background.",
          },
        ],
      },
      {
        id: "output",
        title: "Output",
        nodes: [
          {
            id: "live-execution",
            label: "Live Execution (paper default)",
            kind: "output",
            detail: "Orders sent to brokers, paper by default.",
          },
        ],
      },
    ],
  },
  {
    id: "vibe-trading",
    name: "Vibe-Trading",
    owner: "HKUDS",
    url: "https://github.com/HKUDS/Vibe-Trading",
    starDelta: "+1,148",
    archetype: "Tool-Calling Agent",
    oneLiner:
      "A personal ReAct agent that turns plain language into strategies and backtests.",
    engine: "ReAct agent · 60+ skills · CLI / Web / MCP",
    stages: [
      {
        id: "input",
        title: "Input",
        nodes: [
          {
            id: "nl-request",
            label: "Natural Language Request",
            kind: "input",
            detail: "Describe what you want in plain language.",
          },
        ],
      },
      {
        id: "agent-loop",
        title: "Agent Loop",
        nodes: [
          {
            id: "react-agent",
            label: "ReAct Agent",
            kind: "agent",
            detail:
              "Plans and calls tools step by step; skills, backtests, memory, swarms all flow through tool calls.",
          },
        ],
      },
      {
        id: "skills",
        title: "Skills",
        nodes: [
          {
            id: "backtest",
            label: "Backtest",
            kind: "process",
            detail: "Cross-market backtests.",
            parallelGroup: "skills",
          },
          {
            id: "factor",
            label: "Factor IC/IR",
            kind: "process",
            detail: "Factor analysis.",
            parallelGroup: "skills",
          },
          {
            id: "greeks",
            label: "Greeks",
            kind: "process",
            detail: "Black-Scholes / Greeks.",
            parallelGroup: "skills",
          },
          {
            id: "patterns",
            label: "Patterns",
            kind: "process",
            detail: "Pattern detection and portfolio optimisation.",
            parallelGroup: "skills",
          },
        ],
      },
      {
        id: "guardrails",
        title: "Guardrails",
        nodes: [
          {
            id: "guardrails",
            label: "Connector + Order Guard + Audit + Halt",
            kind: "store",
            detail:
              "Broker profiles with a committed mandate, audit ledger, and instant halt.",
          },
        ],
      },
      {
        id: "output",
        title: "Output",
        nodes: [
          {
            id: "exports",
            label: "Reports / Pine Script / MT5 / MCP",
            kind: "output",
            detail:
              "Exports to reports, TradingView Pine Script, TDX, MetaTrader 5.",
          },
        ],
      },
    ],
  },
];

import { useMemo, useState } from "react";
import type { Repo } from "../data/repos";
import type { ServiceManifestEntry, StatusEntry } from "../services";
import { useLiveRun } from "../liveRun";
import FlowDiagram from "./FlowDiagram";

interface Props {
  repo: Repo;
  service?: ServiceManifestEntry;
  status?: StatusEntry;
  onBack: () => void;
}

export default function ArchitectureView({
  repo,
  service,
  status,
  onBack,
}: Props) {
  const [ticker, setTicker] = useState("NVDA");
  const [date, setDate] = useState("2026-01-15");
  const live = useLiveRun();

  const isUp = status?.status === "up";
  const canStream = !!service?.streamPath && !!service?.url && isUp;

  // id → human label, for the live log.
  const labelOf = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of repo.stages) for (const n of s.nodes) m[n.id] = n.label;
    return m;
  }, [repo]);

  function start() {
    if (!service?.url || !service.streamPath) return;
    const url =
      service.url +
      service.streamPath +
      `?ticker=${encodeURIComponent(ticker)}&date=${encodeURIComponent(date)}`;
    live.start(url);
  }

  // Only show run controls for services that actually expose a stream endpoint.
  const toolbar = service?.streamPath ? (
    <div className="flex items-center gap-1.5">
      <input
        value={ticker}
        onChange={(e) => setTicker(e.target.value.toUpperCase())}
        className="w-20 rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
        placeholder="Ticker"
        aria-label="Ticker"
      />
      <input
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="w-28 rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
        placeholder="YYYY-MM-DD"
        aria-label="Date"
      />
      <button
        type="button"
        onClick={start}
        disabled={!canStream || live.running}
        title={canStream ? "" : "Start the service to run a live debate"}
        className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:border-emerald-400 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-50 disabled:text-zinc-300"
      >
        {live.running ? "● Running…" : "▶ Run live"}
      </button>
    </div>
  ) : null;

  const showPanel =
    live.running || live.log.length > 0 || live.decision || live.error;

  const footerPanel = showPanel ? (
    <div className="mt-4 rounded-lg border border-zinc-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-2.5">
        <span className="text-sm font-medium text-zinc-700">
          Live run · {ticker} · {date}
        </span>
        <div className="flex items-center gap-3 text-xs">
          {live.usage && (
            <span className="text-zinc-500">
              {live.usage.input_tokens.toLocaleString()} in /{" "}
              {live.usage.output_tokens.toLocaleString()} out tok
            </span>
          )}
          {live.costUsd != null ? (
            <span className="rounded bg-zinc-900 px-2 py-0.5 font-medium text-white">
              ${live.costUsd.toFixed(2)} / flow
            </span>
          ) : (
            live.usage && (
              <span
                className="text-zinc-400"
                title="Set PRICE_INPUT_PER_MTOK / PRICE_OUTPUT_PER_MTOK in the service .env to price it"
              >
                cost: set price in .env
              </span>
            )
          )}
          <span className="text-zinc-400">
            {live.running
              ? "streaming real agent output…"
              : live.error
              ? "stopped"
              : "complete"}
          </span>
        </div>
      </div>

      {live.error && (
        <div className="border-b border-zinc-100 bg-amber-50 px-4 py-2 text-sm text-amber-700">
          {live.error}
        </div>
      )}

      {/* Decision banner */}
      {live.decision && (
        <div className="border-b border-zinc-100 bg-emerald-50/60 px-4 py-3">
          <div className="mb-1 flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Decision
            </span>
            {live.signal && (
              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                {live.signal}
              </span>
            )}
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
            {live.decision}
          </p>
        </div>
      )}

      {/* Streamed per-stage log */}
      <ol className="max-h-72 divide-y divide-zinc-50 overflow-y-auto">
        {live.log.map((entry, i) => (
          <li key={`${entry.id}-${i}`} className="px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-emerald-500" aria-hidden>
                ✓
              </span>
              <span className="text-[13px] font-medium text-zinc-800">
                {labelOf[entry.id] ?? entry.id}
              </span>
            </div>
            {entry.snippet && (
              <p className="mt-1 pl-6 text-xs leading-relaxed text-zinc-500">
                {entry.snippet}
              </p>
            )}
          </li>
        ))}
        {live.running && (
          <li className="px-4 py-2.5 pl-10 text-xs text-zinc-400">
            <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-indigo-500 align-middle" />
            working…
          </li>
        )}
      </ol>
    </div>
  ) : null;

  return (
    <FlowDiagram
      repo={repo}
      onBack={onBack}
      liveStatus={live.status}
      toolbar={toolbar}
      footerPanel={footerPanel}
    />
  );
}

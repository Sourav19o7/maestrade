import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Repo } from "../data/repos";
import type { LiveNodeStatus } from "../liveRun";
import { archetypeStyles, kindOrder, kindStyles } from "../theme";
import Stage from "./Stage";
import Connector from "./Connector";

interface Props {
  repo: Repo;
  onBack: () => void;
  liveStatus?: Record<string, LiveNodeStatus>;
  toolbar?: ReactNode; // extra controls beside "Trace flow" (e.g. Run live)
  footerPanel?: ReactNode; // rendered below the diagram (e.g. live log)
}

export default function FlowDiagram({
  repo,
  onBack,
  liveStatus,
  toolbar,
  footerPanel,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [traceStage, setTraceStage] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  // Reset all transient state when switching repos.
  useEffect(() => {
    setHoveredId(null);
    setTraceStage(null);
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  }, [repo.id]);

  useEffect(() => {
    return () => timers.current.forEach((t) => clearTimeout(t));
  }, []);

  const allNodes = useMemo(
    () => repo.stages.flatMap((s) => s.nodes),
    [repo]
  );
  const hoveredNode = allNodes.find((n) => n.id === hoveredId) ?? null;

  const activeNodeIds = useMemo(() => {
    if (traceStage === null) return new Set<string>();
    const stage = repo.stages[traceStage];
    return new Set(stage ? stage.nodes.map((n) => n.id) : []);
  }, [traceStage, repo]);

  function runTrace() {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
    const stepMs = 520;
    repo.stages.forEach((_, i) => {
      const t = window.setTimeout(() => setTraceStage(i), i * stepMs);
      timers.current.push(t);
    });
    const end = window.setTimeout(
      () => setTraceStage(null),
      repo.stages.length * stepMs
    );
    timers.current.push(end);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
          >
            <span aria-hidden>←</span> All repos
          </button>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            {repo.name}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-zinc-500">{repo.oneLiner}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${archetypeStyles[repo.archetype]}`}
          >
            {repo.archetype}
          </span>
          <div className="flex items-center gap-2">
            {toolbar}
            <button
              type="button"
              onClick={runTrace}
              disabled={traceStage !== null}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50"
            >
              ▶ Trace flow
            </button>
          </div>
        </div>
      </div>

      {/* Diagram */}
      <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white p-6">
        <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-start md:justify-start">
          {repo.stages.map((stage, i) => (
            <div
              key={stage.id}
              className="flex flex-col items-stretch gap-3 md:flex-row md:items-start"
            >
              <Stage
                stage={stage}
                activeNodeIds={activeNodeIds}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                liveStatus={liveStatus}
              />
              {i < repo.stages.length - 1 && (
                <Connector
                  active={traceStage !== null && traceStage === i}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Live run panel (log + decision), when provided */}
      {footerPanel}

      {/* Hover caption row (no modal) */}
      <div className="mt-4 min-h-[2.5rem] rounded-md bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
        {hoveredNode ? (
          <span>
            <span className="font-medium text-zinc-900">
              {hoveredNode.label}
            </span>{" "}
            — {hoveredNode.detail}
          </span>
        ) : (
          <span className="text-zinc-400">
            Hover or tap a node to see what it does.
          </span>
        )}
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        {kindOrder.map((k) => (
          <span
            key={k}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500"
          >
            <span
              className={`inline-block h-2.5 w-2.5 rounded-sm ${kindStyles[k].dot}`}
            />
            {kindStyles[k].label}
          </span>
        ))}
      </div>

      {/* Footnote */}
      <div className="mt-6 border-t border-zinc-100 pt-4 text-xs text-zinc-400">
        <span className="text-zinc-500">{repo.engine}</span>
        <span className="mx-2">·</span>
        <a
          href={repo.url}
          target="_blank"
          rel="noreferrer"
          className="text-indigo-500 underline-offset-2 hover:underline"
        >
          {repo.owner}/{repo.name} ↗
        </a>
      </div>
    </div>
  );
}

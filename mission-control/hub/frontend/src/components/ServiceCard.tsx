import type { ServiceManifestEntry, StatusEntry } from "../services";
import { repos } from "../data/repos";
import { archetypeStyles } from "../theme";

interface Props {
  service: ServiceManifestEntry;
  status: StatusEntry | undefined;
  onOpenArchitecture: (id: string) => void;
}

function StatusDot({ status }: { status: StatusEntry | undefined }) {
  const s = status?.status ?? "unknown";
  const map: Record<string, { dot: string; label: string }> = {
    up: { dot: "bg-emerald-500", label: "up" },
    down: { dot: "bg-zinc-300", label: "down" },
    "n/a": { dot: "bg-zinc-200", label: "no UI" },
    unknown: { dot: "bg-zinc-200 animate-pulse", label: "checking…" },
  };
  const m = map[s] ?? map.unknown;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
      <span className={`inline-block h-2 w-2 rounded-full ${m.dot}`} />
      {m.label}
      {status?.latencyMs != null && (
        <span className="text-zinc-300">· {status.latencyMs}ms</span>
      )}
    </span>
  );
}

export default function ServiceCard({
  service,
  status,
  onOpenArchitecture,
}: Props) {
  const repo = repos.find((r) => r.id === service.id);
  const isUp = status?.status === "up";
  const canOpen = service.hasLiveUI && isUp && !!service.url;
  const muted = !service.hasLiveUI;

  return (
    <div
      className={[
        "flex h-full flex-col rounded-lg border bg-white p-5 transition-all duration-200",
        muted
          ? "border-dashed border-zinc-200 bg-zinc-50/40"
          : "border-zinc-200 hover:border-zinc-300 hover:shadow-[0_1px_8px_rgba(0,0,0,0.04)]",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-zinc-900">
            {service.name}
          </h2>
          <p className="truncate text-xs text-zinc-400">{service.owner}</p>
        </div>
        {service.hasLiveUI ? (
          <StatusDot status={status} />
        ) : (
          <span className="rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
            library
          </span>
        )}
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-600">
        {repo?.oneLiner ?? "—"}
      </p>

      {/* LLM badge */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {service.hasLiveUI ? (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            {service.provider} · {service.model}
          </span>
        ) : (
          <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-400">
            Skills library — no live UI
          </span>
        )}
        {repo && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${archetypeStyles[repo.archetype]}`}
          >
            {repo.archetype}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-3">
        <button
          type="button"
          onClick={() => onOpenArchitecture(service.id)}
          className="rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900"
        >
          Architecture
        </button>

        {service.hasLiveUI &&
          (canOpen ? (
            <a
              href={service.url!}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:border-emerald-300"
            >
              Open orchestration ↗
            </a>
          ) : (
            <span
              title={isUp ? "" : "Service is not running"}
              className="cursor-not-allowed rounded-md border border-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-300"
            >
              Open orchestration ↗
            </span>
          ))}

        <a
          href={service.github}
          target="_blank"
          rel="noreferrer"
          className="ml-auto text-xs text-zinc-400 transition-colors hover:text-zinc-700"
        >
          GitHub ↗
        </a>
      </div>
    </div>
  );
}

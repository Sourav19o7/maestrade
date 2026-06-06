import type { FleetState } from "../services";
import ServiceCard from "./ServiceCard";

interface Props {
  fleet: FleetState;
  onOpenArchitecture: (id: string) => void;
}

export default function FleetView({ fleet, onOpenArchitecture }: Props) {
  const { services, status, loading, error, lastCheckedAt } = fleet;
  const liveCount = services.filter(
    (s) => status[s.id]?.status === "up"
  ).length;
  const uiCount = services.filter((s) => s.hasLiveUI).length;

  return (
    <div className="mx-auto max-w-7xl px-8 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Mission Control
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-500">
            Each repo runs as its own independently-LLM'd orchestration. This hub
            explains how each works and links into the live service — it never
            drives the trading logic itself.
          </p>
        </div>
        <div className="text-right text-xs text-zinc-400">
          <div className="font-medium text-zinc-600">
            {liveCount}/{uiCount} services up
          </div>
          {lastCheckedAt && (
            <div>
              checked {new Date(lastCheckedAt).toLocaleTimeString()}
            </div>
          )}
        </div>
      </header>

      {error && (
        <div className="mb-5 rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700">
          Hub backend unreachable ({error}). Is{" "}
          <code className="font-mono">hub-backend</code> running?
        </div>
      )}

      {loading ? (
        <div className="text-sm text-zinc-400">Loading manifest…</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              status={status[service.id]}
              onOpenArchitecture={onOpenArchitecture}
            />
          ))}
        </div>
      )}
    </div>
  );
}

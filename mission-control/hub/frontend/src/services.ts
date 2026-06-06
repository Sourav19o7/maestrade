import { useEffect, useRef, useState } from "react";

export interface ServiceManifestEntry {
  id: string;
  name: string;
  owner: string;
  github: string;
  url: string | null;
  healthPath: string | null;
  streamPath?: string | null;
  provider: string;
  model: string;
  hasLiveUI: boolean;
}

export type ServiceStatus = "up" | "down" | "n/a" | "unknown";

export interface StatusEntry {
  id: string;
  status: ServiceStatus;
  latencyMs: number | null;
  httpStatus?: number;
}

export interface FleetState {
  services: ServiceManifestEntry[];
  status: Record<string, StatusEntry>;
  loading: boolean;
  error: string | null;
  lastCheckedAt: string | null;
}

const POLL_MS = 15000;

export function useFleet(): FleetState {
  const [services, setServices] = useState<ServiceManifestEntry[]>([]);
  const [status, setStatus] = useState<Record<string, StatusEntry>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const mounted = useRef(true);

  // Load the manifest once.
  useEffect(() => {
    mounted.current = true;
    fetch("/api/services")
      .then((r) => {
        if (!r.ok) throw new Error(`/api/services → ${r.status}`);
        return r.json();
      })
      .then((data: ServiceManifestEntry[]) => {
        if (mounted.current) setServices(data);
      })
      .catch((e) => {
        if (mounted.current) setError(String(e.message ?? e));
      })
      .finally(() => {
        if (mounted.current) setLoading(false);
      });
    return () => {
      mounted.current = false;
    };
  }, []);

  // Poll status on an interval.
  useEffect(() => {
    let timer: number;
    async function poll() {
      try {
        const r = await fetch("/api/status");
        if (!r.ok) throw new Error(`/api/status → ${r.status}`);
        const data = await r.json();
        if (!mounted.current) return;
        const map: Record<string, StatusEntry> = {};
        for (const s of data.services as StatusEntry[]) map[s.id] = s;
        setStatus(map);
        setLastCheckedAt(data.checkedAt ?? null);
        setError(null);
      } catch (e) {
        if (mounted.current) setError(String((e as Error).message ?? e));
      } finally {
        timer = window.setTimeout(poll, POLL_MS);
      }
    }
    poll();
    return () => window.clearTimeout(timer);
  }, []);

  return { services, status, loading, error, lastCheckedAt };
}

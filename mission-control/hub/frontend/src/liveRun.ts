import { useCallback, useRef, useState } from "react";

export type LiveNodeStatus = "active" | "done";

export interface LiveLogEntry {
  id: string;
  snippet: string;
}

export interface UsageSummary {
  input_tokens: number;
  output_tokens: number;
}

export interface LiveRunState {
  running: boolean;
  status: Record<string, LiveNodeStatus>;
  log: LiveLogEntry[];
  decision: string | null;
  signal: string | null;
  usage: UsageSummary | null;
  costUsd: number | null;
  error: string | null;
  start: (streamUrl: string) => void;
  reset: () => void;
}

// Drives a Server-Sent-Events run against the service's /run/stream endpoint and
// exposes per-node status so the diagram can light up live.
export function useLiveRun(): LiveRunState {
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<Record<string, LiveNodeStatus>>({});
  const [log, setLog] = useState<LiveLogEntry[]>([]);
  const [decision, setDecision] = useState<string | null>(null);
  const [signal, setSignal] = useState<string | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [costUsd, setCostUsd] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const esRef = useRef<EventSource | null>(null);

  const reset = useCallback(() => {
    esRef.current?.close();
    esRef.current = null;
    setRunning(false);
    setStatus({});
    setLog([]);
    setDecision(null);
    setSignal(null);
    setUsage(null);
    setCostUsd(null);
    setError(null);
  }, []);

  const start = useCallback((streamUrl: string) => {
    esRef.current?.close();
    setStatus({});
    setLog([]);
    setDecision(null);
    setSignal(null);
    setUsage(null);
    setCostUsd(null);
    setError(null);
    setRunning(true);

    const es = new EventSource(streamUrl);
    esRef.current = es;

    es.addEventListener("node", (e) => {
      const d = JSON.parse((e as MessageEvent).data);
      setStatus((s) => ({ ...s, [d.id]: "done" }));
      if (d.snippet) setLog((l) => [...l, { id: d.id, snippet: d.snippet }]);
    });
    es.addEventListener("active", (e) => {
      const d = JSON.parse((e as MessageEvent).data);
      setStatus((s) => (s[d.id] === "done" ? s : { ...s, [d.id]: "active" }));
    });
    es.addEventListener("done", (e) => {
      const d = JSON.parse((e as MessageEvent).data);
      setDecision(d.decision ?? null);
      setSignal(d.signal ?? null);
      setUsage(d.usage ?? null);
      setCostUsd(d.cost_usd ?? null);
      setRunning(false);
      es.close();
    });
    es.addEventListener("error", (e) => {
      // Either a server-sent "error" event or a transport drop.
      const data = (e as MessageEvent).data;
      if (data) {
        try {
          setError(JSON.parse(data).message ?? "stream error");
        } catch {
          setError("stream error");
        }
      } else if (es.readyState === EventSource.CLOSED) {
        setError("connection closed");
      }
      setRunning(false);
      es.close();
    });
  }, []);

  return {
    running, status, log, decision, signal, usage, costUsd, error, start, reset,
  };
}

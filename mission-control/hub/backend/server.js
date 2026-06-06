import express from "express";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

// The manifest lives one level up (hub/services.config.json). It is the single,
// non-secret source of truth — the backend never sees provider API keys.
const MANIFEST_PATH =
  process.env.MANIFEST_PATH || join(__dirname, "..", "services.config.json");

async function loadManifest() {
  const raw = await readFile(MANIFEST_PATH, "utf-8");
  return JSON.parse(raw);
}

const app = express();

app.get("/api/services", async (_req, res) => {
  try {
    res.json(await loadManifest());
  } catch (err) {
    res.status(500).json({ error: `Failed to read manifest: ${err.message}` });
  }
});

// Server-side health check — pinging services from the browser would trip CORS,
// so the hub backend does it and reports a simple up/down + latency.
async function checkService(service) {
  if (!service.url || !service.hasLiveUI) {
    return { id: service.id, status: "n/a", latencyMs: null };
  }
  const target = service.url + (service.healthPath || "/");
  const started = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    // We don't care about the body — any HTTP response means the port is alive.
    const resp = await fetch(target, {
      method: "GET",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return {
      id: service.id,
      status: resp.ok || resp.status < 500 ? "up" : "down",
      httpStatus: resp.status,
      latencyMs: Date.now() - started,
    };
  } catch {
    clearTimeout(timeout);
    return { id: service.id, status: "down", latencyMs: null };
  }
}

app.get("/api/status", async (_req, res) => {
  try {
    const manifest = await loadManifest();
    const results = await Promise.all(manifest.map(checkService));
    res.json({ checkedAt: new Date().toISOString(), services: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`[hub-backend] listening on :${PORT}`);
});

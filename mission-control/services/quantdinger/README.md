# quantdinger service

QuantDinger is **Docker-native** and ships its own `docker-compose.yml` with
Postgres + Redis + its Vue web UI (published as GHCR images). Rather than
rebuild it, fold it into Mission Control one of two ways:

## Option A — `include:` the upstream compose (recommended)

Clone QuantDinger next to `mission-control/` and add to the root compose:

```yaml
include:
  - ../QuantDinger/docker-compose.yml
```

Then make sure its web UI maps to host port **8004** (override the published
port in the included file or via an override file).

## Option B — reference its GHCR image directly

Add a service block in the root `docker-compose.yml` pointing at the pinned
GHCR image tag from the QuantDinger README, mapping the UI to `8004:<its-port>`
and loading `services/quantdinger/.env`.

Either way:
- the LLM is configured independently in `services/quantdinger/.env`
- the hub only health-checks `http://localhost:8004` and links out to it

See the upstream README for the exact image names, internal ports, and the
environment variables its Agent Gateway / MCP server expects.

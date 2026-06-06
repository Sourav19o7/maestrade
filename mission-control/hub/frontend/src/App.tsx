import { useState } from "react";
import { useFleet } from "./services";
import { repos } from "./data/repos";
import FleetView from "./components/FleetView";
import ArchitectureView from "./components/ArchitectureView";

export default function App() {
  const fleet = useFleet();
  const [archRepoId, setArchRepoId] = useState<string | null>(null);

  const repo = archRepoId ? repos.find((r) => r.id === archRepoId) ?? null : null;
  const service = repo
    ? fleet.services.find((s) => s.id === repo.id)
    : undefined;

  return (
    <div className="min-h-full">
      {repo ? (
        <ArchitectureView
          repo={repo}
          service={service}
          status={service ? fleet.status[service.id] : undefined}
          onBack={() => setArchRepoId(null)}
        />
      ) : (
        <FleetView fleet={fleet} onOpenArchitecture={setArchRepoId} />
      )}
    </div>
  );
}

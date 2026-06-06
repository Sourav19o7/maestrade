import { useState } from "react";
import { repos } from "./data/repos";
import RepoGrid from "./components/RepoGrid";
import FlowDiagram from "./components/FlowDiagram";

export default function App() {
  const [selectedRepoId, setSelectedRepoId] = useState<string | null>(null);
  const selected = repos.find((r) => r.id === selectedRepoId) ?? null;

  return (
    <div className="min-h-full">
      {selected ? (
        <FlowDiagram repo={selected} onBack={() => setSelectedRepoId(null)} />
      ) : (
        <RepoGrid onSelect={setSelectedRepoId} />
      )}
    </div>
  );
}

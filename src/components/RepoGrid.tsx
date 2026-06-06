import { repos } from "../data/repos";
import RepoCard from "./RepoCard";

interface Props {
  onSelect: (id: string) => void;
}

export default function RepoGrid({ onSelect }: Props) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          How They Work
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-zinc-500">
          A quiet anatomy of six AI/agent repos — how information flows from
          input to output inside each one. Pick a card to trace its pipeline.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}

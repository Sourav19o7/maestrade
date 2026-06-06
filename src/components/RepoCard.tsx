import type { Repo } from "../data/repos";
import { archetypeStyles } from "../theme";

interface Props {
  repo: Repo;
  onSelect: (id: string) => void;
}

export default function RepoCard({ repo, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={() => onSelect(repo.id)}
      className="group flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-zinc-900">
            {repo.name}
          </h2>
          <p className="truncate text-xs text-zinc-400">{repo.owner}</p>
        </div>
        <span className="shrink-0 rounded-full bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
          {repo.starDelta}
        </span>
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-600">
        {repo.oneLiner}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${archetypeStyles[repo.archetype]}`}
        >
          {repo.archetype}
        </span>
        <span className="text-xs text-zinc-300 transition-colors group-hover:text-zinc-500">
          View flow →
        </span>
      </div>
    </button>
  );
}

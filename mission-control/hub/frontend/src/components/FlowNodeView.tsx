import type { FlowNode } from "../data/repos";
import { kindStyles } from "../theme";

interface Props {
  node: FlowNode;
  active: boolean; // trace-flow pulse
  hovered: boolean;
  onHover: (id: string | null) => void;
  live?: "active" | "done"; // real execution status during a live run
}

export default function FlowNodeView({
  node,
  active,
  hovered,
  onHover,
  live,
}: Props) {
  const style = kindStyles[node.kind];
  return (
    <button
      type="button"
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
      onClick={() => onHover(hovered ? null : node.id)}
      aria-pressed={hovered}
      className={[
        "relative w-full rounded-md border px-3 py-2 text-left transition-all duration-200",
        "text-[13px] font-medium leading-snug",
        style.node,
        active || live === "active" ? "trace-active" : "",
        live === "done" ? "ring-1 ring-emerald-400" : "",
        live === "active" ? "ring-1 ring-indigo-400" : "",
        hovered ? "ring-1 ring-indigo-300" : "",
      ].join(" ")}
    >
      <span className="block">{node.label}</span>
      <span className="mt-0.5 block text-[10px] font-normal uppercase tracking-wide opacity-50">
        {style.label}
      </span>
      {live === "done" && (
        <span className="absolute right-1.5 top-1.5 text-emerald-500" aria-hidden>
          ✓
        </span>
      )}
      {live === "active" && (
        <span
          className="absolute right-1.5 top-1.5 h-2 w-2 animate-pulse rounded-full bg-indigo-500"
          aria-hidden
        />
      )}
    </button>
  );
}

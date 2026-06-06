import type { FlowNode } from "../data/repos";
import { kindStyles } from "../theme";

interface Props {
  node: FlowNode;
  active: boolean; // trace-flow pulse
  hovered: boolean;
  onHover: (id: string | null) => void;
}

export default function FlowNodeView({ node, active, hovered, onHover }: Props) {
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
        "w-full rounded-md border px-3 py-2 text-left transition-all duration-200",
        "text-[13px] font-medium leading-snug",
        style.node,
        active ? "trace-active" : "",
        hovered ? "ring-1 ring-indigo-300" : "",
      ].join(" ")}
    >
      <span className="block">{node.label}</span>
      <span className="mt-0.5 block text-[10px] font-normal uppercase tracking-wide opacity-50">
        {style.label}
      </span>
    </button>
  );
}

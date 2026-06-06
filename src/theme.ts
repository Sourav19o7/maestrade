import type { Archetype, NodeKind } from "./data/repos";

// Node-kind palette — muted, low-saturation tints. Tailwind classes are
// written out in full so the JIT compiler keeps them.
export interface KindStyle {
  label: string;
  node: string; // base node classes (bg + border + text)
  dot: string; // legend swatch
}

export const kindStyles: Record<NodeKind, KindStyle> = {
  input: {
    label: "Input",
    node: "bg-slate-50 border-slate-300 text-slate-700",
    dot: "bg-slate-300",
  },
  process: {
    label: "Process",
    node: "bg-blue-50 border-blue-200 text-blue-800",
    dot: "bg-blue-300",
  },
  agent: {
    label: "Agent",
    node: "bg-violet-50 border-violet-200 text-violet-800",
    dot: "bg-violet-300",
  },
  store: {
    label: "Store",
    node: "bg-amber-50 border-amber-200 text-amber-800",
    dot: "bg-amber-300",
  },
  output: {
    label: "Output",
    node: "bg-emerald-50 border-emerald-200 text-emerald-800",
    dot: "bg-emerald-300",
  },
  external: {
    label: "External",
    node: "bg-gray-50 border-gray-300 border-dashed text-gray-600",
    dot: "bg-gray-300",
  },
};

// Archetype pills reuse the same restrained family.
export const archetypeStyles: Record<Archetype, string> = {
  "Multi-Agent Debate": "bg-violet-50 text-violet-700 border-violet-200",
  "Agent-Native Network": "bg-blue-50 text-blue-700 border-blue-200",
  "Skills Library": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Scheduled Pipeline": "bg-amber-50 text-amber-700 border-amber-200",
  "Self-Hosted Platform": "bg-slate-100 text-slate-700 border-slate-300",
  "Tool-Calling Agent": "bg-rose-50 text-rose-700 border-rose-200",
};

export const kindOrder: NodeKind[] = [
  "input",
  "process",
  "agent",
  "store",
  "output",
  "external",
];

import type { FlowStage } from "../data/repos";
import type { LiveNodeStatus } from "../liveRun";
import FlowNodeView from "./FlowNodeView";

// Groups whose side-by-side nodes argue with each other get a bidirectional
// "⇄" hint between them. Other parallel groups (analysts, skills, …) just
// stack as a fan-out.
const DEBATE_GROUPS = new Set(["debate", "risk"]);

interface Props {
  stage: FlowStage;
  activeNodeIds: Set<string>;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  liveStatus?: Record<string, LiveNodeStatus>;
}

export default function Stage({
  stage,
  activeNodeIds,
  hoveredId,
  onHover,
  liveStatus,
}: Props) {
  const isDebate = DEBATE_GROUPS.has(stage.id);

  return (
    <div className="flex w-44 shrink-0 flex-col gap-2">
      <div className="text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        {stage.title}
      </div>
      <div className="flex flex-col gap-2">
        {stage.nodes.map((node, i) => (
          <div key={node.id} className="flex flex-col gap-2">
            <div className="animate-fade-up">
              <FlowNodeView
                node={node}
                active={activeNodeIds.has(node.id)}
                hovered={hoveredId === node.id}
                onHover={onHover}
                live={liveStatus?.[node.id]}
              />
            </div>
            {isDebate && i < stage.nodes.length - 1 && (
              <div
                className="text-center text-xs text-indigo-300"
                aria-hidden
                title="argue back and forth"
              >
                ⇅
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

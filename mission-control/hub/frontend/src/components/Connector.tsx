interface Props {
  active: boolean;
}

// Thin arrow drawn between two consecutive stages. Points right on desktop;
// rotates to point down when stages wrap to a vertical stack on mobile.
export default function Connector({ active }: Props) {
  return (
    <div
      className="flex shrink-0 items-center justify-center self-center rotate-90 md:rotate-0"
      aria-hidden
    >
      <svg
        width="34"
        height="14"
        viewBox="0 0 34 14"
        fill="none"
        className="transition-colors duration-200"
      >
        <line
          x1="0"
          y1="7"
          x2="27"
          y2="7"
          stroke="currentColor"
          strokeWidth="1"
          className={active ? "text-indigo-400" : "text-zinc-300"}
        />
        <path
          d="M27 3 L33 7 L27 11"
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
          className={active ? "text-indigo-400" : "text-zinc-300"}
        />
      </svg>
    </div>
  );
}

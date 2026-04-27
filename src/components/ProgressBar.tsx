interface Props {
  completed: number;
  total: number;
  showLabel?: boolean;
  size?: "sm" | "md";
}

export default function ProgressBar({
  completed,
  total,
  showLabel = true,
  size = "md",
}: Props) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex-1 overflow-hidden rounded-full bg-[var(--line)] ${size === "sm" ? "h-1.5" : "h-2"}`}
      >
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,var(--lagoon),var(--lagoon-deep))] transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--sea-ink-soft)]">
          {pct}%
        </span>
      )}
    </div>
  );
}

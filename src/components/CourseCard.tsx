import { Link } from "@tanstack/react-router";

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

const LEVEL_COLOR: Record<string, string> = {
  beginner: "rgba(47,106,74,0.12)",
  intermediate: "rgba(79,184,178,0.14)",
  advanced: "rgba(100,149,237,0.14)",
};

const LEVEL_TEXT: Record<string, string> = {
  beginner: "var(--palm)",
  intermediate: "var(--lagoon-deep)",
  advanced: "#5b7ec7",
};

interface Props {
  slug: string;
  title: string;
  excerpt?: string | null;
  level: string;
  authorName?: string | null;
  animationDelay?: number;
}

export default function CourseCard({
  slug,
  title,
  excerpt,
  level,
  authorName,
  animationDelay = 0,
}: Props) {
  return (
    <Link
      to="/courses/$slug"
      params={{ slug }}
      className="island-shell rise-in group flex flex-col rounded-2xl p-5 no-underline transition hover:-translate-y-0.5"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
          style={{
            background: LEVEL_COLOR[level] ?? "rgba(23,58,64,0.08)",
            color: LEVEL_TEXT[level] ?? "var(--sea-ink-soft)",
          }}
        >
          {LEVEL_LABEL[level] ?? level}
        </span>
      </div>

      <h3 className="mb-2 text-base font-semibold leading-snug text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
        {title}
      </h3>

      {excerpt && (
        <p className="m-0 line-clamp-2 text-sm text-[var(--sea-ink-soft)]">
          {excerpt}
        </p>
      )}

      {authorName && (
        <p className="mt-auto pt-4 text-xs text-[var(--sea-ink-soft)] opacity-70">
          by {authorName}
        </p>
      )}
    </Link>
  );
}

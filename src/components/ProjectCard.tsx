import { Link } from "@tanstack/react-router";

interface Props {
  slug: string;
  title: string;
  shortDescription?: string | null;
  authorName?: string | null;
  categoryName?: string | null;
  pricingCents: number;
  thumbnail?: string | null;
}

function formatPrice(cents: number) {
  if (cents === 0) return "Free";
  return `€${(cents / 100).toFixed(2)}`;
}

export default function ProjectCard({
  slug,
  title,
  shortDescription,
  authorName,
  categoryName,
  pricingCents,
  thumbnail,
}: Props) {
  return (
    <Link
      to="/projects/$slug"
      params={{ slug }}
      className="group block no-underline"
    >
      <div className="island-shell flex h-full flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:shadow-md">
        {thumbnail ? (
          <div className="aspect-video w-full overflow-hidden bg-[var(--sand)]">
            <img
              src={thumbnail}
              alt={title}
              className="h-full w-full object-cover transition group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-[var(--sand)]">
            <svg
              className="h-10 w-10 text-[var(--sea-ink-soft)] opacity-30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug text-[var(--sea-ink)]">
              {title}
            </h3>
            <span className="shrink-0 rounded-full bg-[var(--brand-btn)] px-2.5 py-0.5 text-[11px] font-bold text-white">
              {formatPrice(pricingCents)}
            </span>
          </div>

          {shortDescription && (
            <p className="line-clamp-2 text-xs leading-relaxed text-[var(--sea-ink-soft)]">
              {shortDescription}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between pt-2">
            {authorName && (
              <span className="text-[11px] text-[var(--sea-ink-soft)]">
                by {authorName}
              </span>
            )}
            {categoryName && (
              <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                {categoryName}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

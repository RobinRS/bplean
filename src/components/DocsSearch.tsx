import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import MiniSearch from "minisearch";
import { allPages, findSection } from "#/lib/docs";

interface Result {
  slug: string;
  title: string;
  sectionTitle: string | undefined;
  excerpt: string | null;
}

function buildIndex() {
  const pages = allPages();
  const ms = new MiniSearch<{ id: string; title: string; content: string }>({
    fields: ["title", "content"],
    storeFields: ["title"],
    searchOptions: {
      boost: { title: 3 },
      fuzzy: 0.2,
      prefix: true,
    },
  });
  ms.addAll(pages.map((p) => ({ id: p.slug, title: p.title, content: p.content })));
  return ms;
}

function excerpt(content: string, query: string): string | null {
  const lower = content.toLowerCase();
  const words = query.toLowerCase().split(/\s+/);
  let idx = -1;
  for (const w of words) {
    idx = lower.indexOf(w);
    if (idx !== -1) break;
  }
  if (idx === -1) return null;
  const start = Math.max(0, idx - 60);
  const end = Math.min(content.length, idx + 120);
  const raw = content.slice(start, end).replace(/[`#*_]/g, "");
  return (start > 0 ? "…" : "") + raw + (end < content.length ? "…" : "");
}

interface Props {
  onSelect: (slug: string) => void;
}

export default function DocsSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");

  const index = useMemo(() => buildIndex(), []);

  const results: Result[] = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return index.search(q).slice(0, 8).map((hit) => {
      const page = allPages().find((p) => p.slug === hit.id)!;
      const section = findSection(hit.id);
      return {
        slug: hit.id,
        title: page.title,
        sectionTitle: section?.title,
        excerpt: excerpt(page.content, q),
      };
    });
  }, [query, index]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="relative">
      {/* Input */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search docs…"
          className="w-full rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] py-2 pl-9 pr-3 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-btn)]"
        />
      </div>

      {/* Results — absolute so they overlay the nav below */}
      {hasQuery && (
        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-10 flex flex-col gap-0.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] py-1 shadow-lg">
          {results.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[var(--sea-ink-soft)]">No results</p>
          ) : (
            results.map((r) => (
              <button
                key={r.slug}
                onClick={() => { onSelect(r.slug); setQuery(""); }}
                className="flex flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-[var(--chip-bg)]"
              >
                <span className="text-sm font-semibold text-[var(--sea-ink)]">{r.title}</span>
                {r.sectionTitle && (
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--brand-btn)]">
                    {r.sectionTitle}
                  </span>
                )}
                {r.excerpt && (
                  <span className="mt-0.5 line-clamp-2 text-xs text-[var(--sea-ink-soft)]">
                    {r.excerpt}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

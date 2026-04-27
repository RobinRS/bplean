import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Copy, ExternalLink, Check, Search } from "lucide-react";
import {
  EXAMPLES,
  CATEGORY_LABELS,
  CATEGORIES,
  examplesByCategory,
  encodeForPlayground,
  type ExampleCategory,
  type Example,
} from "#/lib/examples";

export const Route = createFileRoute("/examples/")({
  validateSearch: (s: Record<string, unknown>) => ({
    cat: (CATEGORIES.includes(s.cat as ExampleCategory)
      ? (s.cat as ExampleCategory)
      : undefined) as ExampleCategory | undefined,
  }),
  head: () => ({
    meta: [
      { title: "ABAP Code Examples — bplean" },
      {
        name: "description",
        content:
          "Categorised, runnable ABAP code examples covering basics, database, OOP, ALV, BAPIs, Fiori RAP and more.",
      },
      { property: "og:title", content: "ABAP Code Examples — bplean" },
      { property: "og:url", content: "https://bplean.com/examples" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/examples" }],
  }),
  component: ExamplesPage,
});

// ── Copy button ────────────────────────────────────────────────────────────────

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      title="Copy code"
      className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--sea-ink-soft)] transition hover:border-[var(--lagoon)] hover:text-[var(--sea-ink)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[var(--lagoon-deep)]" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

// ── Example card ──────────────────────────────────────────────────────────────

function ExampleCard({ example }: { example: Example }) {
  const playgroundHref = `/playground?code=${encodeForPlayground(example.code)}`;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[var(--sea-ink)]">
              {example.title}
            </h3>
            <span className="shrink-0 rounded-full bg-[rgba(86,198,190,0.15)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--lagoon-deep)]">
              {CATEGORY_LABELS[example.category]}
            </span>
            {example.playgroundReady && (
              <span className="shrink-0 rounded-full bg-[rgba(47,106,74,0.12)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--palm)]">
                Playground ready
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[var(--sea-ink-soft)]">
            {example.description}
          </p>
        </div>
      </div>

      {/* Code block */}
      <div className="relative flex-1 overflow-x-auto bg-[var(--sand)] font-mono text-xs leading-relaxed">
        <pre className="p-4 text-[var(--sea-ink)]">{example.code}</pre>
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {example.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded border border-[var(--line)] px-1.5 py-0.5 text-[10px] text-[var(--sea-ink-soft)]"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <CopyButton code={example.code} />
          <a
            href={playgroundHref}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--lagoon)] bg-[rgba(86,198,190,0.1)] px-2.5 py-1.5 text-xs font-medium text-[var(--lagoon-deep)] no-underline transition hover:bg-[rgba(86,198,190,0.2)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open in Playground
          </a>
        </div>
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────

function ExamplesPage() {
  const { cat } = Route.useSearch();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const base = examplesByCategory(cat);
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q)) ||
        e.code.toLowerCase().includes(q)
    );
  }, [cat, search]);

  function setCategory(next: ExampleCategory | undefined) {
    navigate({ to: "/examples/", search: { cat: next } } as any);
    setSearch("");
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      {/* Header */}
      <div className="mb-8">
        <p className="island-kicker mb-1">Runnable snippets</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Code Examples
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--sea-ink-soft)]">
          Categorised, copy-ready ABAP snippets. Click{" "}
          <span className="font-semibold text-[var(--lagoon-deep)]">
            Open in Playground
          </span>{" "}
          on any example tagged "Playground ready" to run it instantly in your browser.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search examples…"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] py-2.5 pl-9 pr-4 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
          />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategory(undefined)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !cat
                ? "bg-[var(--brand-btn)] text-white"
                : "border border-[var(--line)] bg-[var(--surface)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            }`}
          >
            All ({EXAMPLES.length})
          </button>
          {CATEGORIES.map((c) => {
            const count = EXAMPLES.filter((e) => e.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setCategory(c === cat ? undefined : c)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  cat === c
                    ? "bg-[var(--brand-btn)] text-white"
                    : "border border-[var(--line)] bg-[var(--surface)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
                }`}
              >
                {CATEGORY_LABELS[c]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="text-[var(--sea-ink-soft)]">
            No examples match your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((ex) => (
            <ExampleCard key={ex.id} example={ex} />
          ))}
        </div>
      )}
    </main>
  );
}

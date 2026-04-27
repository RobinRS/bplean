import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import MiniSearch from "minisearch";
import {
  Search,
  BookOpen,
  GraduationCap,
  FolderGit2,
  Layers,
  ArrowRight,
  X,
} from "lucide-react";
import { allPages, findSection, bookOf } from "#/lib/docs";
import { getSearchData } from "#/server/search";

// ── Types ─────────────────────────────────────────────────────────────────────

type Kind = "page" | "doc" | "course" | "project";

interface Item {
  id: string;
  kind: Kind;
  title: string;
  subtitle: string;
  body: string;
  href: string;
}

interface HitItem {
  id: string;
  kind: Kind;
  title: string;
  subtitle: string;
  href: string;
}

// ── Static data ───────────────────────────────────────────────────────────────

const QUICK_LINKS: Item[] = [
  { id: "page-courses",    kind: "page", title: "Courses",       subtitle: "Structured ABAP learning paths",  body: "courses learn abap structured",       href: "/courses" },
  { id: "page-tutorials",  kind: "page", title: "Tutorials",     subtitle: "Video tutorials from YouTube",    body: "tutorials videos watch youtube",      href: "/tutorials" },
  { id: "page-docs",       kind: "page", title: "Documentation", subtitle: "ABAP language reference",         body: "docs reference language documentation", href: "/docs" },
  { id: "page-projects",   kind: "page", title: "Projects",      subtitle: "Open-source ABAP projects",       body: "projects community tools open source", href: "/projects" },
  { id: "page-playground", kind: "page", title: "Playground",    subtitle: "Run ABAP in the browser",         body: "playground editor run code online",    href: "/playground" },
  { id: "page-about",      kind: "page", title: "About",         subtitle: "About bplean",              body: "about mission team",                   href: "/about" },
];

function docItems(): Item[] {
  return allPages().map((p) => {
    const section = findSection(p.slug);
    return {
      id: `doc-${p.slug}`,
      kind: "doc",
      title: p.title,
      subtitle: section?.title ?? "Docs",
      body: p.content.replace(/[`#*_[\]]/g, " ").slice(0, 1500),
      href: `/docs/${bookOf(p.slug)}/${p.slug}`,
    };
  });
}

// ── MiniSearch ────────────────────────────────────────────────────────────────

function buildIndex(items: Item[]) {
  const ms = new MiniSearch<Item>({
    idField: "id",
    fields: ["title", "subtitle", "body"],
    storeFields: ["title", "subtitle", "kind", "href"],
    searchOptions: {
      boost: { title: 4, subtitle: 2 },
      fuzzy: 0.2,
      prefix: true,
    },
  });
  ms.addAll(items);
  return ms;
}

// ── Kind metadata ─────────────────────────────────────────────────────────────

const KIND_LABEL: Record<Kind, string> = {
  page: "Page",
  doc: "Doc",
  course: "Course",
  project: "Project",
};

const KIND_BADGE: Record<Kind, string> = {
  page:    "bg-[var(--sand)] text-[var(--sea-ink-soft)]",
  doc:     "bg-[rgba(86,198,190,0.15)] text-[var(--lagoon-deep)]",
  course:  "bg-[rgba(12,94,102,0.12)] text-[var(--brand-btn)]",
  project: "bg-[rgba(180,120,40,0.12)] text-[#8a5a1a] dark:text-[#d4955a]",
};

const KIND_ICON: Record<Kind, React.ReactNode> = {
  page:    <Layers className="h-4 w-4" />,
  doc:     <BookOpen className="h-4 w-4" />,
  course:  <GraduationCap className="h-4 w-4" />,
  project: <FolderGit2 className="h-4 w-4" />,
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function GlobalSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [serverData, setServerData] = useState<{
    courses: { slug: string; title: string; excerpt: string | null; authorName: string | null; level: string }[];
    projects: { slug: string; title: string; shortDescription: string | null; categoryName: string | null }[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [focusedIdx, setFocusedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Keyboard shortcut ──────────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ── Open / close side-effects ──────────────────────────────────────────────

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setFocusedIdx(0);
    requestAnimationFrame(() => inputRef.current?.focus());

    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    }
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // ── Lazy-load server data ──────────────────────────────────────────────────

  useEffect(() => {
    if (!open || serverData !== null || loading) return;
    setLoading(true);
    getSearchData()
      .then((d) => setServerData(d))
      .catch(() => setServerData({ courses: [], projects: [] }))
      .finally(() => setLoading(false));
  }, [open, serverData, loading]);

  // ── Index ──────────────────────────────────────────────────────────────────

  const allItems = useMemo<Item[]>(() => {
    const base: Item[] = [...QUICK_LINKS, ...docItems()];
    if (!serverData) return base;

    const courseItems: Item[] = serverData.courses.map((c) => ({
      id: `course-${c.slug}`,
      kind: "course",
      title: c.title,
      subtitle: c.excerpt ?? `${c.level} course`,
      body: [c.title, c.excerpt ?? "", c.authorName ?? ""].join(" "),
      href: `/courses/${c.slug}`,
    }));

    const projectItems: Item[] = serverData.projects.map((p) => ({
      id: `project-${p.slug}`,
      kind: "project",
      title: p.title,
      subtitle: p.categoryName ?? "Project",
      body: [p.title, p.shortDescription ?? "", p.categoryName ?? ""].join(" "),
      href: `/projects/${p.slug}`,
    }));

    return [...base, ...courseItems, ...projectItems];
  }, [serverData]);

  const index = useMemo(() => buildIndex(allItems), [allItems]);

  // ── Search results ─────────────────────────────────────────────────────────

  const results = useMemo<HitItem[]>(() => {
    const q = query.trim();
    if (!q) return [];
    return index.search(q).slice(0, 10).map((hit) => ({
      id: hit.id as string,
      kind: hit.kind as Kind,
      title: hit.title as string,
      subtitle: hit.subtitle as string,
      href: hit.href as string,
    }));
  }, [query, index]);

  const activeList: HitItem[] = query.trim()
    ? results
    : QUICK_LINKS.map(({ body: _body, ...rest }) => rest);

  // ── Keyboard navigation ────────────────────────────────────────────────────

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIdx((i) => Math.min(i + 1, activeList.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = activeList[focusedIdx];
      if (item) select(item.href);
    }
  }

  function select(href: string) {
    setOpen(false);
    navigate({ to: href as any });
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open search"
        className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1.5 text-sm text-[var(--sea-ink-soft)] transition hover:border-[var(--lagoon)] hover:text-[var(--sea-ink)]"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden lg:inline">Search…</span>
        <kbd className="hidden rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium leading-none lg:inline">
          ⌘K
        </kbd>
      </button>

      {/* Modal */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Panel */}
          <div className="fixed inset-x-4 top-16 z-50 mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl">
            {/* Input row */}
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4">
              <Search className="h-4 w-4 shrink-0 text-[var(--sea-ink-soft)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setFocusedIdx(0); }}
                onKeyDown={onInputKeyDown}
                placeholder="Search pages, docs, courses, projects…"
                className="flex-1 bg-transparent py-4 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)] focus:outline-none"
              />
              {loading && (
                <div className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--brand-btn)]" />
              )}
              <button
                onClick={() => setOpen(false)}
                className="shrink-0 rounded-lg p-1.5 text-[var(--sea-ink-soft)] hover:bg-[var(--chip-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[min(480px,60vh)] overflow-y-auto">
              {!query.trim() && (
                <p className="px-4 pb-1 pt-3 text-[10px] font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
                  Quick links
                </p>
              )}

              {query.trim() && results.length === 0 && !loading && (
                <p className="px-4 py-8 text-center text-sm text-[var(--sea-ink-soft)]">
                  No results for{" "}
                  <span className="font-semibold text-[var(--sea-ink)]">"{query}"</span>
                </p>
              )}

              <div className="pb-2">
                {activeList.map((item, i) => (
                  <button
                    key={item.id}
                    onClick={() => select(item.href)}
                    onMouseEnter={() => setFocusedIdx(i)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                      i === focusedIdx ? "bg-[var(--chip-bg)]" : "hover:bg-[var(--chip-bg)]"
                    }`}
                  >
                    {/* Icon */}
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sand)] text-[var(--sea-ink-soft)]">
                      {KIND_ICON[item.kind]}
                    </div>

                    {/* Text */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                          {item.title}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${KIND_BADGE[item.kind]}`}
                        >
                          {KIND_LABEL[item.kind]}
                        </span>
                      </div>
                      {item.subtitle && (
                        <p className="truncate text-xs text-[var(--sea-ink-soft)]">
                          {item.subtitle}
                        </p>
                      )}
                    </div>

                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--sea-ink-soft)]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Footer hints */}
            <div className="flex items-center gap-4 border-t border-[var(--line)] px-4 py-2">
              {(
                [
                  ["↑↓", "navigate"],
                  ["↵",  "open"],
                  ["Esc", "close"],
                ] as const
              ).map(([key, label]) => (
                <span key={key} className="flex items-center gap-1 text-[10px] text-[var(--sea-ink-soft)] opacity-50">
                  <kbd className="rounded border border-[var(--line)] bg-[var(--sand)] px-1 py-0.5 font-mono text-[10px] leading-none">
                    {key}
                  </kbd>
                  {label}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}

import { createFileRoute, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BOOKS, allPages, firstPage, findBook, bookOf } from "#/lib/docs";
import DocPageContent from "#/components/DocPageContent";
import DocsSearch from "#/components/DocsSearch";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: 'ABAP Reference Documentation | bplean' },
      { name: 'description', content: 'Comprehensive ABAP language reference covering data types, control flow, internal tables, OOP, Open SQL, CDS views, and HANA programming.' },
      { property: 'og:title', content: 'ABAP Reference Documentation' },
      { property: 'og:description', content: 'Comprehensive ABAP language reference — data types, OOP, Open SQL, CDS views, and more.' },
      { property: 'og:url', content: 'https://bplean.com/docs' },
    ],
    links: [{ rel: 'canonical', href: 'https://bplean.com/docs' }],
  }),
  component: DocsLayout,
});

// ── Layout ─────────────────────────────────────────────────────────────────

function DocsLayout() {
  const location = useRouterState({ select: (s) => s.location });
  const navigate = useNavigate();

  const pathParts = location.pathname.split("/docs/")[1]?.split("/") ?? [];
  const slug = pathParts[1] ?? pathParts[0] ?? firstPage().slug;

  // Active book — derived from slug, falls back to first book
  const slugBook = findBook(slug);
  const [selectedBookId, setSelectedBookId] = useState(slugBook?.id ?? BOOKS[0].id);

  // Sync book selector when navigating to a page in a different book
  useEffect(() => {
    const book = findBook(slug);
    if (book) setSelectedBookId(book.id);
  }, [slug]);

  const selectedBook = BOOKS.find((b) => b.id === selectedBookId) ?? BOOKS[0];

  // Scroll mode — persisted in localStorage, hydrated after mount
  const [scrollMode, setScrollMode] = useState(false);
  const [activeSlug, setActiveSlug] = useState(slug);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const stored = localStorage.getItem("docs-scroll-mode");
    if (stored === "true") setScrollMode(true);
  }, []);

  // Keep activeSlug in sync when navigating in normal mode
  useEffect(() => {
    if (!scrollMode) setActiveSlug(slug);
  }, [slug, scrollMode]);

  // Scroll-position tracking for scroll mode
  useEffect(() => {
    if (!scrollMode) return;

    const pages = allPages();
    const HEADER_H = 56;
    const THRESHOLD = Math.round(window.innerHeight * 0.3);

    function updateActive() {
      let best = pages[0];
      for (const p of pages) {
        const el = sectionRefs.current[p.slug];
        if (!el) continue;
        if (el.getBoundingClientRect().top - HEADER_H <= THRESHOLD) {
          best = p;
        }
      }
      setActiveSlug(best.slug);
    }

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();

    return () => window.removeEventListener("scroll", updateActive);
  }, [scrollMode]);

  function toggleScrollMode() {
    const next = !scrollMode;
    setScrollMode(next);
    localStorage.setItem("docs-scroll-mode", String(next));

    if (next) {
      requestAnimationFrame(() => {
        sectionRefs.current[activeSlug]?.scrollIntoView({ behavior: "instant" });
      });
    } else {
      navigate({ to: "/docs/$book/$slug", params: { book: bookOf(activeSlug), slug: activeSlug } } as any);
    }
  }

  function handleNavClick(targetSlug: string) {
    if (scrollMode) {
      sectionRefs.current[targetSlug]?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate({ to: "/docs/$book/$slug", params: { book: bookOf(targetSlug), slug: targetSlug } } as any);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sticky top-[53px] hidden h-[calc(100dvh-53px)] w-[272px] shrink-0 flex-col overflow-y-auto border-r border-[var(--line)] bg-[var(--surface)] lg:flex">
        <div className="flex flex-col gap-4 px-4 py-6">
          {/* Search */}
          <DocsSearch onSelect={(s) => handleNavClick(s)} />

          {/* Book selector + scroll icon */}
          <div className="flex items-center gap-2">
            <select
              value={selectedBookId}
              onChange={(e) => {
                const book = BOOKS.find((b) => b.id === e.target.value);
                if (!book) return;
                setSelectedBookId(book.id);
                const firstSlug = book.sections[0]?.pages[0]?.slug;
                if (firstSlug) handleNavClick(firstSlug);
              }}
              className="min-w-0 flex-1 cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1.5 text-sm font-semibold text-[var(--sea-ink)] outline-none focus:ring-2 focus:ring-[var(--brand-btn)]"
            >
              {BOOKS.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.icon} {book.title}
                </option>
              ))}
            </select>

            <button
              role="switch"
              aria-checked={scrollMode}
              aria-label="Toggle continuous scroll"
              title={scrollMode ? "Continuous scroll on" : "Continuous scroll off"}
              onClick={toggleScrollMode}
              className={`flex shrink-0 items-center justify-center rounded-xl border p-1.5 transition-colors ${
                scrollMode
                  ? "border-[var(--brand-btn)] bg-[var(--brand-btn)] text-white"
                  : "border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                <line x1="3" y1="4" x2="13" y2="4" strokeLinecap="round" />
                <line x1="3" y1="8" x2="13" y2="8" strokeLinecap="round" />
                <line x1="3" y1="12" x2="10" y2="12" strokeLinecap="round" />
                <polyline points="12,10 14,12 12,14" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Navigation for selected book */}
          <nav className="flex flex-col gap-4">
            {selectedBook.sections.map((section) => {
              const isSectionActive = section.pages.some((p) => p.slug === activeSlug);
              return (
                <div key={section.id}>
                  <p
                    className={`mb-1 px-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                      isSectionActive
                        ? "text-[var(--sea-ink)]"
                        : "text-[var(--sea-ink-soft)] opacity-60"
                    }`}
                  >
                    {section.title}
                  </p>
                  <ul className="flex flex-col">
                    {section.pages.map((page) => {
                      const isActive = page.slug === activeSlug;
                      return (
                        <li key={page.slug}>
                          <button
                            onClick={() => handleNavClick(page.slug)}
                            className={`flex w-full items-center rounded-lg py-1 pl-5 pr-2 text-left text-sm transition-colors ${
                              isActive
                                ? "border-l-2 border-[var(--brand-btn)] pl-[18px] font-semibold text-[var(--sea-ink)]"
                                : "font-medium text-[var(--sea-ink-soft)] opacity-50 hover:opacity-100 hover:text-[var(--sea-ink)]"
                            }`}
                          >
                            {page.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Content */}
      <div className="min-w-0 flex-1">
        {scrollMode ? (
          <AllPages sectionRefs={sectionRefs} />
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
}

// ── All-pages scroll view ──────────────────────────────────────────────────

function AllPages({
  sectionRefs,
}: {
  sectionRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
}) {
  const pages = allPages();

  return (
    <div>
      {pages.map((page, i) => {
        const isLast = i === pages.length - 1;
        return (
          <article
            key={page.slug}
            data-slug={page.slug}
            ref={(el) => { sectionRefs.current[page.slug] = el; }}
            className={`mx-auto max-w-3xl px-6 py-14 sm:px-10 ${
              !isLast ? "border-b border-[var(--line)]" : ""
            }`}
          >
            <DocPageContent page={page} />
          </article>
        );
      })}
    </div>
  );
}

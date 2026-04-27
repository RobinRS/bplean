import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, Tag } from "lucide-react";
import { getPublishedBlogPosts } from "#/server/blog";

export const Route = createFileRoute("/blog/")({
  loader: () => getPublishedBlogPosts(),
  head: () => ({
    meta: [
      { title: "Blog — bplean" },
      { name: "description", content: "In-depth articles on SAP development, functional configuration, ABAP programming, and the SAP ecosystem — written by practitioners." },
      { property: "og:title", content: "Blog — bplean" },
      { property: "og:url", content: "https://bplean.com/blog" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const posts = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));

  const visible = posts.filter((p) => {
    const matchesSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.excerpt?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !activeCategory || p.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.22),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(79,70,229,0.10),transparent_66%)]" />
        <p className="island-kicker mb-3">Articles & Insights</p>
        <h1 className="display-title mb-4 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          The bplean Blog
        </h1>
        <p className="max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Deep-dives into SAP development, functional configuration, ABAP programming, and the broader SAP ecosystem — written by practitioners for practitioners.
        </p>
      </section>

      {/* Filters */}
      <section className="mt-8 flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Search articles…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-2 text-sm text-[var(--sea-ink)] outline-none placeholder:text-[var(--sea-ink-soft)] focus:border-[var(--lagoon)] sm:w-64"
        />
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory(null)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                activeCategory === null
                  ? "bg-[var(--brand-btn)] text-white"
                  : "border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat!)}
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                  activeCategory === cat
                    ? "bg-[var(--brand-btn)] text-white"
                    : "border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Posts */}
      <section className="mt-8">
        {visible.length === 0 ? (
          <div className="island-shell rounded-2xl py-16 text-center">
            <p className="text-2xl">📝</p>
            <p className="mt-3 text-sm text-[var(--sea-ink-soft)]">
              {posts.length === 0
                ? "No articles published yet — check back soon."
                : "No articles match your search."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((post) => (
              <Link
                key={post.id}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] no-underline transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                {/* Cover */}
                {post.coverImageUrl ? (
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-gradient-to-br from-indigo-500/10 to-purple-600/10">
                    <span className="text-4xl opacity-30">📖</span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  {post.category && (
                    <span className="island-kicker mb-2 capitalize">{post.category}</span>
                  )}
                  <h2 className="mb-2 text-base font-bold leading-snug text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-[var(--sea-ink-soft)]">
                      {post.excerpt}
                    </p>
                  )}
                  <div className="mt-auto flex items-center gap-2 text-xs text-[var(--sea-ink-soft)]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                  {post.tags && post.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {(post.tags as string[]).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="flex items-center gap-1 rounded-full bg-[var(--chip-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--sea-ink-soft)]"
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

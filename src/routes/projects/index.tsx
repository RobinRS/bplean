import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { getProjects, getProjectCategories } from "#/server/projects";
import ProjectCard from "#/components/ProjectCard";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "ABAP Projects — bplean" },
      {
        name: "description",
        content:
          "Open-source ABAP projects built by the community. Browse, download, and support ABAP developers.",
      },
      { property: "og:title", content: "ABAP Projects — bplean" },
      { property: "og:url", content: "https://bplean.com/projects" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/projects" }],
  }),
  loader: async () => {
    const [projects, categories] = await Promise.all([
      getProjects({ data: {} }),
      getProjectCategories(),
    ]);
    return { projects, categories };
  },
  component: ProjectsPage,
});

function ProjectsPage() {
  const { projects, categories } = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = projects.filter((p) => {
    const matchesCategory =
      !activeCategory ||
      p.categorySlug === activeCategory;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.shortDescription ?? "").toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      {/* Header */}
      <div className="mb-8">
        <p className="island-kicker mb-1">Community tools</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          ABAP Projects
        </h1>
        <p className="mt-2 text-[var(--sea-ink-soft)]">
          Open-source projects built by affiliated authors and engineers. Free
          to use — pay what feels right if it saves you time in production.
        </p>
      </div>

      {/* Search + category filter */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] py-2.5 pl-9 pr-4 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !activeCategory
                ? "bg-[var(--brand-btn)] text-white"
                : "border border-[var(--line)] bg-[var(--surface)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() =>
                setActiveCategory(
                  activeCategory === cat.slug ? null : cat.slug
                )
              }
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === cat.slug
                  ? "bg-[var(--brand-btn)] text-white"
                  : "border border-[var(--line)] bg-[var(--surface)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="text-[var(--sea-ink-soft)]">
            {projects.length === 0
              ? "No projects published yet. Check back soon!"
              : "No projects match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard
              key={p.id}
              slug={p.slug}
              title={p.title}
              shortDescription={p.shortDescription}
              authorName={p.authorName}
              categoryName={p.categoryName}
              pricingCents={p.pricingCents}
              thumbnail={p.thumbnail}
            />
          ))}
        </div>
      )}
    </main>
  );
}

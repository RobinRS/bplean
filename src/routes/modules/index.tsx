import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { MODULE_CATEGORIES } from "#/lib/modules";
import { getPublishedModulesWithTcodes } from "#/server/modules-admin";

export const Route = createFileRoute("/modules/")({
  loader: async () => {
    return getPublishedModulesWithTcodes();
  },
  head: () => ({
    meta: [
      { title: "SAP Modules — bplean" },
      { name: "description", content: "Explore every SAP module — MM, SD, FI/CO, HR, EWM, PP, PM, QM, PS, ABAP, and Basis. Key transactions, important tables, and process overviews." },
      { property: "og:title", content: "SAP Modules — bplean" },
      { property: "og:url", content: "https://bplean.com/modules" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/modules" }],
  }),
  component: ModulesIndex,
});

const DEFAULT_BG = "linear-gradient(135deg,rgba(100,116,139,.20) 0%,rgba(71,85,105,.10) 100%)";
const DEFAULT_BORDER = "rgba(100,116,139,0.28)";
const DEFAULT_ABBR_COLOR = "text-slate-500";

function ModulesIndex() {
  const modules = Route.useLoaderData();
  const [activeCategory, setActiveCategory] = useState("all");

  const visible =
    activeCategory === "all"
      ? modules
      : modules.filter((m) => m.category === activeCategory);

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.28),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.16),transparent_66%)]" />
        <p className="island-kicker mb-3">Reference</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--sea-ink)] sm:text-5xl">
          Every SAP module,<br />
          <span className="text-[var(--lagoon-deep)]">in one place.</span>
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Key transactions, important tables, business process flows, and documentation links — for every major SAP module.
        </p>
      </section>

      {/* Category filter */}
      <section className="mt-10">
        <div className="flex flex-wrap gap-2">
          {MODULE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                activeCategory === cat.id
                  ? "bg-[var(--brand-btn)] text-white shadow-sm"
                  : "border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Module grid */}
      <section className="mt-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((m) => {
            const bg = m.bg ?? DEFAULT_BG;
            const border = m.border ?? DEFAULT_BORDER;
            const abbrColor = m.abbrColor ?? DEFAULT_ABBR_COLOR;
            const topics = (m.topics as string[]) ?? [];
            return (
              <Link
                key={m.id}
                to="/modules/$id"
                params={{ id: m.slug }}
                className="group flex flex-col overflow-hidden rounded-2xl border no-underline transition-all hover:-translate-y-0.5 hover:shadow-lg"
                style={{ borderColor: border }}
              >
                {/* Image strip */}
                <div
                  className="flex h-28 flex-col items-center justify-center gap-1"
                  style={{ background: bg }}
                >
                  <span className={`font-mono text-3xl font-black tracking-tight ${abbrColor}`}>
                    {m.abbr ?? m.slug.toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-[var(--sea-ink-soft)]">{m.title}</span>
                </div>

                <div className="flex flex-1 flex-col bg-[var(--surface-strong)] p-5">
                  <p className="mb-4 text-sm leading-relaxed text-[var(--sea-ink-soft)]">{m.description}</p>

                  {/* Topics */}
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {topics.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--sea-ink-soft)]"
                      >
                        {t}
                      </span>
                    ))}
                    {topics.length > 4 && (
                      <span className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--sea-ink-soft)]">
                        +{topics.length - 4}
                      </span>
                    )}
                  </div>

                  {/* Key transactions preview */}
                  {m.tcodes.length > 0 && (
                    <div className="mb-5">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[var(--sea-ink-soft)] opacity-70">
                        Key Transactions
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {m.tcodes.slice(0, 5).map((code) => (
                          <span
                            key={code}
                            className="rounded border px-2 py-0.5 font-mono text-xs font-semibold text-[var(--sea-ink)]"
                            style={{ background: bg, borderColor: border }}
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <span className="mt-auto flex items-center gap-1 text-sm font-semibold text-[var(--lagoon-deep)] no-underline group-hover:underline">
                    Explore {m.abbr ?? m.slug.toUpperCase()} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}

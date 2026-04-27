import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, Hash, Layers, Zap } from "lucide-react";
import { getPublicModule, getPublicModuleRichData } from "#/server/modules-admin";

export const Route = createFileRoute("/modules/$id")({
  loader: async ({ params }) => {
    const dbMod = await getPublicModule({ data: params.id });
    if (!dbMod || !dbMod.published) throw notFound();

    const richData = await getPublicModuleRichData({ data: dbMod.id });

    const dbTcodes = richData.tcodes.map((t) => ({ code: t.code, desc: t.description ?? "" }));
    const dbTables = richData.tables.map((t) => ({ name: t.name, desc: t.description ?? "" }));
    const dbProcesses = richData.processes.map((p) => ({
      title: p.title,
      abbr: p.abbr ?? "",
      steps: p.steps.map((st) => ({ code: st.tcodeCode, label: st.label })),
    }));

    return {
      id: dbMod.id,
      slug: dbMod.slug,
      title: dbMod.title,
      abbr: dbMod.abbr ?? dbMod.slug.toUpperCase(),
      desc: dbMod.description ?? "",
      color: dbMod.color ?? "rgba(100,116,139,0.10)",
      category: dbMod.category ?? "technical",
      longDesc: dbMod.longDescription ?? "",
      bg: dbMod.bg ?? dbMod.color ?? "rgba(100,116,139,0.10)",
      border: dbMod.border ?? "rgba(100,116,139,0.28)",
      abbrColor: dbMod.abbrColor ?? "text-slate-500",
      topics: (dbMod.topics as string[]) ?? [],
      transactions: dbTcodes,
      tables: dbTables,
      processes: dbProcesses,
      docBook: dbMod.docBook ?? null,
      docSlug: dbMod.docSlug ?? null,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const mod = loaderData;
    return {
      meta: [
        { title: `SAP ${mod.abbr} — ${mod.title} | bplean` },
        { name: "description", content: mod.desc },
        { property: "og:title", content: `SAP ${mod.abbr} — ${mod.title}` },
        { property: "og:url", content: `https://bplean.com/modules/${mod.slug}` },
        { property: "og:image", content: `https://bplean.com/api/og?title=${encodeURIComponent("SAP " + mod.abbr + " — " + mod.title)}&desc=${encodeURIComponent(mod.desc)}` },
      ],
      links: [{ rel: "canonical", href: `https://bplean.com/modules/${mod.slug}` }],
    };
  },
  component: ModulePage,
});

function ModulePage() {
  const mod = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-[var(--sea-ink-soft)]">
        <Link to="/modules" className="hover:text-[var(--sea-ink)]">Modules</Link>
        <span>/</span>
        <span className="text-[var(--sea-ink)]">{mod.abbr}</span>
      </nav>

      {/* Hero */}
      <section
        className="island-shell relative overflow-hidden rounded-[2rem] px-6 py-12 sm:px-12 sm:py-16"
        style={{ background: mod.bg }}
      >
        <p className="island-kicker mb-3 capitalize">{mod.category}</p>
        <div className="flex items-start gap-5">
          <span className={`hidden font-mono text-5xl font-black tracking-tight sm:block ${mod.abbrColor}`}>
            {mod.abbr}
          </span>
          <div>
            <h1 className="display-title mb-3 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
              {mod.title}
            </h1>
            <p className="max-w-2xl text-base text-[var(--sea-ink-soft)]">{mod.desc}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {mod.docBook && mod.docSlug ? (
            <Link
              to="/docs/$book/$slug"
              params={{ book: mod.docBook, slug: mod.docSlug }}
              className="flex items-center gap-2 rounded-full bg-[var(--brand-btn)] dark-text px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:brightness-[0.88]"
            >
              Open Documentation <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-5 py-2.5 text-sm font-medium text-[var(--sea-ink-soft)]">
              Docs coming soon
            </span>
          )}
          <Link
            to="/reference"
            className="flex items-center gap-2 rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5"
          >
            Table & TCode Search
          </Link>
        </div>
      </section>

      {/* Long description */}
      {mod.longDesc && (
        <section className="mt-10">
          <div className="prose prose-sm max-w-none text-[var(--sea-ink-soft)]">
            {mod.longDesc.split("\n\n").map((para, i) => {
              const rendered = para.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
              return (
                <p
                  key={i}
                  className="mb-4 leading-relaxed text-[var(--sea-ink-soft)]"
                  dangerouslySetInnerHTML={{ __html: rendered }}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Topics */}
      {mod.topics.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="h-4 w-4 text-[var(--lagoon-deep)]" />
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">Key Topics</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {mod.topics.map((t) => (
              <span
                key={t}
                className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 text-sm font-medium text-[var(--sea-ink-soft)]"
              >
                {t}
              </span>
            ))}
          </div>
        </section>
      )}

      {(mod.transactions.length > 0 || mod.tables.length > 0) && (
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {/* Transactions */}
          {mod.transactions.length > 0 && (
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[var(--lagoon-deep)]" />
                  <h2 className="text-lg font-bold text-[var(--sea-ink)]">Key Transactions</h2>
                </div>
                <Link
                  to="/reference"
                  search={{ q: mod.abbr, tab: "transactions" } as any}
                  className="text-xs font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]">
                {mod.transactions.map((tx, i) => (
                  <Link
                    key={tx.code}
                    to="/reference/transactions/$tcode"
                    params={{ tcode: tx.code.replace("/", "_") }}
                    className={`flex items-center gap-3 px-4 py-3 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                  >
                    <span
                      className="shrink-0 rounded border px-2 py-0.5 font-mono text-xs font-bold text-[var(--sea-ink)]"
                      style={{ background: mod.bg, borderColor: mod.border }}
                    >
                      {tx.code}
                    </span>
                    <span className="flex-1 text-sm text-[var(--sea-ink-soft)]">{tx.desc}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--sea-ink-soft)] opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Tables */}
          {mod.tables.length > 0 && (
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4 text-[var(--lagoon-deep)]" />
                  <h2 className="text-lg font-bold text-[var(--sea-ink)]">Important Tables</h2>
                </div>
                <Link
                  to="/reference"
                  search={{ q: mod.abbr, tab: "tables" } as any}
                  className="text-xs font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]">
                {mod.tables.map((tbl, i) => (
                  <Link
                    key={tbl.name}
                    to="/reference/tables/$name"
                    params={{ name: tbl.name }}
                    className={`flex items-center gap-3 px-4 py-3 no-underline transition hover:bg-[var(--chip-bg)] ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
                  >
                    <span className="shrink-0 font-mono text-sm font-bold text-[var(--lagoon-deep)]">
                      {tbl.name}
                    </span>
                    <span className="flex-1 text-sm text-[var(--sea-ink-soft)]">{tbl.desc}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--sea-ink-soft)] opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Business processes */}
      {mod.processes.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-xl font-bold text-[var(--sea-ink)]">Business Process Flows</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {mod.processes.map((proc) => (
              <article
                key={proc.abbr}
                className="rounded-2xl border p-5 transition hover:-translate-y-0.5"
                style={{ background: mod.color, borderColor: mod.border }}
              >
                <div className="mb-4 flex items-center gap-3">
                  <span
                    className="rounded-xl px-3 py-1.5 font-mono text-sm font-black text-[var(--sea-ink)]"
                    style={{ background: mod.border }}
                  >
                    {proc.abbr}
                  </span>
                  <p className="font-semibold text-[var(--sea-ink)]">{proc.title}</p>
                </div>
                <ol className="space-y-2">
                  {proc.steps.map((step, i) => (
                    <li key={step.code} className="flex items-center gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--sea-ink)]/10 text-[10px] font-bold text-[var(--sea-ink-soft)]">
                        {i + 1}
                      </span>
                      <span className="rounded border border-[var(--line)] bg-[var(--surface-strong)]/70 px-2 py-0.5 font-mono text-xs font-semibold text-[var(--sea-ink)]">
                        {step.code}
                      </span>
                      <span className="text-sm text-[var(--sea-ink-soft)]">{step.label}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Back */}
      <div className="mt-14 border-t border-[var(--line)] pt-8">
        <Link
          to="/modules"
          className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← All modules
        </Link>
      </div>
    </main>
  );
}

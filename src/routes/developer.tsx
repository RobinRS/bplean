import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Code2, GraduationCap, Terminal } from "lucide-react";

export const Route = createFileRoute("/developer")({
  head: () => ({
    meta: [
      { title: "ABAP Developer Hub — bplean" },
      {
        name: "description",
        content:
          "Your entry point for ABAP development. Language reference, code examples, live playground, and structured courses — all free.",
      },
      { property: "og:title", content: "ABAP Developer Hub" },
      {
        property: "og:description",
        content:
          "Language syntax, OOP, Open SQL, CDS views, Fiori/RAP — everything an ABAP developer needs.",
      },
      { property: "og:url", content: "https://bplean.com/developer" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/developer" }],
  }),
  component: DeveloperHub,
});

// ── Data ──────────────────────────────────────────────────────────────────────

const ENTRY_POINTS = [
  {
    icon: <GraduationCap className="h-7 w-7" />,
    label: "Courses",
    desc: "Structured learning paths from zero to production-ready ABAP",
    href: "/courses",
    bg: "linear-gradient(135deg,rgba(79,184,178,.22) 0%,rgba(50,143,151,.12) 100%)",
    color: "text-[var(--lagoon-deep)]",
  },
  {
    icon: <Terminal className="h-7 w-7" />,
    label: "Playground",
    desc: "Run real ABAP in your browser — no SAP system required",
    href: "/playground",
    bg: "linear-gradient(135deg,rgba(245,158,11,.2) 0%,rgba(217,119,6,.08) 100%)",
    color: "text-amber-600",
  },
  {
    icon: <Code2 className="h-7 w-7" />,
    label: "Code Examples",
    desc: "Ready-to-copy ABAP snippets across 9 categories",
    href: "/examples",
    bg: "linear-gradient(135deg,rgba(99,102,241,.18) 0%,rgba(79,70,229,.08) 100%)",
    color: "text-indigo-500",
  },
  {
    icon: <BookOpen className="h-7 w-7" />,
    label: "Reference Docs",
    desc: "Complete language reference — syntax, patterns, and best practices",
    href: "/docs/developer/what-is-abap",
    bg: "linear-gradient(135deg,rgba(47,106,74,.2) 0%,rgba(34,197,94,.08) 100%)",
    color: "text-[var(--palm)]",
  },
] as const;

const TOPICS = [
  {
    emoji: "📦",
    title: "Data Types & Variables",
    desc: "Elementary types, strings, dates, packed decimals, and structured types",
    href: "/docs/developer/data-types",
    bg: "linear-gradient(135deg,rgba(79,184,178,.2) 0%,rgba(50,143,151,.1) 100%)",
  },
  {
    emoji: "📋",
    title: "Internal Tables",
    desc: "STANDARD, SORTED, and HASHED tables — keys, field symbols, and data refs",
    href: "/docs/developer/table-types",
    bg: "linear-gradient(135deg,rgba(99,102,241,.18) 0%,rgba(79,70,229,.08) 100%)",
  },
  {
    emoji: "🏗️",
    title: "Object-Oriented ABAP",
    desc: "Classes, interfaces, inheritance, design patterns, and SOLID principles",
    href: "/docs/developer/classes",
    bg: "linear-gradient(135deg,rgba(245,158,11,.18) 0%,rgba(217,119,6,.08) 100%)",
  },
  {
    emoji: "🗄️",
    title: "Open SQL",
    desc: "SELECT, JOIN, subqueries, aggregations, and performance hints",
    href: "/docs/developer/open-sql",
    bg: "linear-gradient(135deg,rgba(239,68,68,.12) 0%,rgba(185,28,28,.06) 100%)",
  },
  {
    emoji: "🔭",
    title: "CDS Views",
    desc: "Core Data Services — annotations, associations, and HANA push-down",
    href: "/docs/developer/cds-views",
    bg: "linear-gradient(135deg,rgba(139,92,246,.16) 0%,rgba(109,40,217,.08) 100%)",
  },
  {
    emoji: "🌐",
    title: "Fiori & RAP",
    desc: "RESTful Application Programming model, OData, and Fiori UX patterns",
    href: "/modules/abap",
    bg: "linear-gradient(135deg,rgba(20,184,166,.18) 0%,rgba(15,118,110,.08) 100%)",
  },
  {
    emoji: "📊",
    title: "ALV Reporting",
    desc: "Classic ALV, Grid, OO-ALV, hierarchical lists and interactive events",
    href: "/examples/?cat=alv",
    bg: "linear-gradient(135deg,rgba(234,179,8,.16) 0%,rgba(161,98,7,.08) 100%)",
  },
  {
    emoji: "🔌",
    title: "BAPIs & RFCs",
    desc: "Remote function calls, standard BAPIs, and integration patterns",
    href: "/examples/?cat=bapis",
    bg: "linear-gradient(135deg,rgba(47,106,74,.18) 0%,rgba(34,197,94,.08) 100%)",
  },
] as const;

const EXAMPLES_CATS = [
  { cat: "basics", label: "Language Basics" },
  { cat: "database", label: "Database" },
  { cat: "oop", label: "OOP" },
  { cat: "alv", label: "ALV" },
  { cat: "bapis", label: "BAPIs" },
  { cat: "fiori-rap", label: "Fiori / RAP" },
] as const;

const TCODES = [
  {
    code: "SE38",
    area: "Editor",
    label: "ABAP Editor",
    desc: "Create, edit, and execute ABAP reports and programs",
    color: "rgba(79,184,178,.15)",
    border: "rgba(79,184,178,.35)",
  },
  {
    code: "SE80",
    area: "Editor",
    label: "Object Navigator",
    desc: "Browse and manage all repository objects in one tree",
    color: "rgba(79,184,178,.15)",
    border: "rgba(79,184,178,.35)",
  },
  {
    code: "SE11",
    area: "Dictionary",
    label: "ABAP Dictionary",
    desc: "Data elements, domains, structures, transparent tables",
    color: "rgba(99,102,241,.12)",
    border: "rgba(99,102,241,.35)",
  },
  {
    code: "SE37",
    area: "Function",
    label: "Function Builder",
    desc: "Create and test function modules and function groups",
    color: "rgba(245,158,11,.14)",
    border: "rgba(245,158,11,.38)",
  },
  {
    code: "SE24",
    area: "OOP",
    label: "Class Builder",
    desc: "Define global ABAP classes, interfaces, and methods",
    color: "rgba(139,92,246,.14)",
    border: "rgba(139,92,246,.35)",
  },
  {
    code: "SE16N",
    area: "Dictionary",
    label: "Table Browser",
    desc: "View, filter, and export database table contents",
    color: "rgba(99,102,241,.12)",
    border: "rgba(99,102,241,.35)",
  },
  {
    code: "ST05",
    area: "Debug",
    label: "SQL Trace",
    desc: "Capture and analyse Open SQL performance at runtime",
    color: "rgba(239,68,68,.10)",
    border: "rgba(239,68,68,.32)",
  },
  {
    code: "SAT",
    area: "Debug",
    label: "ABAP Trace",
    desc: "Runtime Analysis tool — profile CPU and hit counts",
    color: "rgba(239,68,68,.10)",
    border: "rgba(239,68,68,.32)",
  },
  {
    code: "SMOD",
    area: "Extension",
    label: "User Exit Mods",
    desc: "Browse and activate SAP-defined modification exits",
    color: "rgba(47,106,74,.14)",
    border: "rgba(47,106,74,.35)",
  },
  {
    code: "CMOD",
    area: "Extension",
    label: "Project Enhancements",
    desc: "Manage enhancement projects grouping multiple exits",
    color: "rgba(47,106,74,.14)",
    border: "rgba(47,106,74,.35)",
  },
  {
    code: "WE19",
    area: "Interface",
    label: "IDoc Test Tool",
    desc: "Reprocess or create test IDocs for interface testing",
    color: "rgba(20,184,166,.14)",
    border: "rgba(20,184,166,.35)",
  },
  {
    code: "SPROXY",
    area: "Interface",
    label: "Service Proxy",
    desc: "Generate proxy objects for web service / PI integration",
    color: "rgba(20,184,166,.14)",
    border: "rgba(20,184,166,.35)",
  },
] as const;

// ── Page ──────────────────────────────────────────────────────────────────────

function DeveloperHub() {
  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,.3),transparent_65%)]" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(50,143,151,.18),transparent_65%)]" />

        <div className="relative">
          <span className="island-kicker mb-3 block">Role · ABAP Developer</span>
          <h1 className="display-title mb-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--sea-ink)] sm:text-5xl">
            Build modern SAP applications —<br />
            <span className="text-[var(--lagoon-deep)]">from first WRITE to Fiori.</span>
          </h1>
          <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
            Whether you are picking up ABAP for the first time or migrating classic reports to S/4HANA RAP services, this is your starting point. Courses, reference docs, runnable examples, and a live playground — all free.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/courses"
              className="rounded-full bg-[var(--brand-btn)] px-6 py-3 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
            >
              Start learning
            </Link>
            <Link
              to="/playground"
              className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-6 py-3 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95]"
            >
              Open playground
            </Link>
          </div>
        </div>
      </section>

      {/* Entry points */}
      <section className="mt-12">
        <p className="island-kicker mb-4">Where to start</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ENTRY_POINTS.map((ep) => (
            <Link
              key={ep.href}
              to={ep.href as any}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] no-underline transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div
                className="flex h-24 items-center justify-center"
                style={{ background: ep.bg }}
              >
                <span className={`${ep.color} transition-transform duration-200 group-hover:scale-110`}>
                  {ep.icon}
                </span>
              </div>
              <div className="flex-1 p-4">
                <span className="mb-1 block font-semibold text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
                  {ep.label}
                </span>
                <span className="block text-sm text-[var(--sea-ink-soft)]">{ep.desc}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Topics */}
      <section className="mt-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="island-kicker mb-1">Language topics</p>
            <h2 className="text-2xl font-bold text-[var(--sea-ink)]">Core ABAP concepts</h2>
          </div>
          <Link
            to="/docs/developer/what-is-abap"
            className="flex items-center gap-1 text-sm font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
          >
            All docs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOPICS.map((t) => (
            <Link
              key={t.href}
              to={t.href as any}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] no-underline transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              {/* Visual image tile */}
              <div
                className="flex h-20 items-center justify-center text-3xl"
                style={{ background: t.bg }}
              >
                {t.emoji}
              </div>
              <div className="flex-1 p-4">
                <span className="mb-1 block text-sm font-semibold text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
                  {t.title}
                </span>
                <span className="block text-xs leading-snug text-[var(--sea-ink-soft)]">
                  {t.desc}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Code examples quick access */}
      <section className="mt-14">
        <div className="island-shell rounded-2xl p-6 sm:p-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="island-kicker mb-1">Code examples</p>
              <h2 className="text-xl font-bold text-[var(--sea-ink)]">
                Copy-paste ABAP snippets by category
              </h2>
            </div>
            <Link
              to="/examples"
              className="flex items-center gap-1 text-sm font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
            >
              Browse all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES_CATS.map(({ cat, label }) => (
              <Link
                key={cat}
                to="/examples/"
                search={{ cat } as any}
                className="rounded-full border border-[var(--chip-line)] bg-[var(--chip-bg)] px-4 py-2 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:border-[var(--lagoon)]/50 hover:bg-[var(--link-bg-hover)] hover:text-[var(--lagoon-deep)]"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Transaction reference */}
      <section className="mt-14">
        <p className="island-kicker mb-1">Quick reference</p>
        <h2 className="mb-6 text-2xl font-bold text-[var(--sea-ink)]">
          Common developer transactions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TCODES.map((t) => (
            <article
              key={t.code}
              className="flex items-start gap-4 rounded-2xl border p-4 transition hover:-translate-y-0.5"
              style={{ background: t.color, borderColor: t.border }}
            >
              <span
                className="shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-sm font-bold text-[var(--sea-ink)]"
                style={{ background: t.border }}
              >
                {t.code}
              </span>
              <div>
                <span className="block text-sm font-semibold text-[var(--sea-ink)]">
                  {t.label}
                </span>
                <span className="block text-xs text-[var(--sea-ink-soft)]">{t.desc}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="island-shell mt-14 rounded-[2rem] px-8 py-12 text-center">
        <h2 className="mb-3 text-2xl font-bold text-[var(--sea-ink)]">
          Ready to write your first program?
        </h2>
        <p className="mx-auto mb-7 max-w-lg text-[var(--sea-ink-soft)]">
          Open the playground and run real ABAP code in seconds — or start a structured course and go from basics to Fiori.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/playground"
            className="rounded-full bg-[var(--brand-btn)] px-8 py-3.5 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
          >
            Open playground
          </Link>
          <Link
            to="/docs/developer/what-is-abap"
            className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-8 py-3.5 text-base font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95]"
          >
            Read the docs
          </Link>
        </div>
      </section>
    </main>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Server, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/basis")({
  head: () => ({
    meta: [
      { title: "Basis / Admin Hub — bplean" },
      {
        name: "description",
        content:
          "Your SAP Basis administrator entry point. HANA architecture, transport management, system monitoring, user administration, and performance tuning.",
      },
      { property: "og:title", content: "Basis / Admin Hub" },
      {
        property: "og:description",
        content:
          "HANA, transport, security, monitoring — everything a Basis administrator needs in one place.",
      },
      { property: "og:url", content: "https://bplean.com/basis" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/basis" }],
  }),
  component: BasisHub,
});

// ── Data ──────────────────────────────────────────────────────────────────────

const ENTRY_POINTS = [
  {
    icon: <Server className="h-7 w-7" />,
    label: "Admin Docs",
    desc: "HANA, transport, security, and performance reference",
    href: "/docs/admin/hana-architecture",
    bg: "linear-gradient(135deg,rgba(100,116,139,.22) 0%,rgba(71,85,105,.12) 100%)",
    color: "text-slate-500",
  },
  {
    icon: <ShieldCheck className="h-7 w-7" />,
    label: "Security & Auth",
    desc: "User administration, roles, authorisations, and compliance",
    href: "/docs/admin/hana-db-admin",
    bg: "linear-gradient(135deg,rgba(139,92,246,.18) 0%,rgba(109,40,217,.08) 100%)",
    color: "text-violet-500",
  },
  {
    icon: <BookOpen className="h-7 w-7" />,
    label: "Courses",
    desc: "Structured Basis learning paths from system landscape to HANA tuning",
    href: "/courses",
    bg: "linear-gradient(135deg,rgba(79,184,178,.22) 0%,rgba(50,143,151,.12) 100%)",
    color: "text-[var(--lagoon-deep)]",
  },
] as const;

const AREAS = [
  {
    emoji: "🏛️",
    title: "HANA Architecture",
    desc: "In-memory database internals, column store, row store, memory management, and backup strategies",
    href: "/docs/admin/hana-architecture",
    bg: "linear-gradient(135deg,rgba(100,116,139,.22) 0%,rgba(71,85,105,.12) 100%)",
  },
  {
    emoji: "🚂",
    title: "Transport Management",
    desc: "Three-system landscape, STMS configuration, transport routes, import queues, and change request flow",
    href: "/docs/admin/as-transport",
    bg: "linear-gradient(135deg,rgba(245,158,11,.18) 0%,rgba(217,119,6,.08) 100%)",
  },
  {
    emoji: "📡",
    title: "System Monitoring",
    desc: "Work process monitoring, system log analysis, background job management, and alert infrastructure",
    href: "/docs/admin/hana-monitoring",
    bg: "linear-gradient(135deg,rgba(79,184,178,.2) 0%,rgba(50,143,151,.1) 100%)",
  },
  {
    emoji: "🔐",
    title: "User & Auth Management",
    desc: "User master records, role concept, profile generator, authorisation objects, and SoD controls",
    href: "/docs/admin/hana-db-admin",
    bg: "linear-gradient(135deg,rgba(139,92,246,.18) 0%,rgba(109,40,217,.08) 100%)",
  },
  {
    emoji: "🛡️",
    title: "Security & Compliance",
    desc: "Network security, encryption, audit logging, GDPR relevance, and SAP Security Baseline",
    href: "/modules/basis",
    bg: "linear-gradient(135deg,rgba(239,68,68,.12) 0%,rgba(185,28,28,.06) 100%)",
  },
  {
    emoji: "⚡",
    title: "Performance Tuning",
    desc: "Work process sizing, memory parameters, SQL optimisation, index strategy, and HANA monitors",
    href: "/docs/admin/hana-monitoring",
    bg: "linear-gradient(135deg,rgba(47,106,74,.2) 0%,rgba(34,197,94,.08) 100%)",
  },
] as const;

const TCODE_GROUPS = [
  {
    group: "System Monitoring",
    color: "rgba(79,184,178,.12)",
    border: "rgba(79,184,178,.30)",
    items: [
      { code: "SM21", label: "System Log", desc: "Application server message log" },
      { code: "SM50", label: "Work Processes", desc: "Monitor active work processes on local instance" },
      { code: "SM66", label: "Global WP Overview", desc: "Cross-instance work process monitor" },
      { code: "AL08", label: "Users Logged On", desc: "All active users across system" },
      { code: "SM13", label: "Update Records", desc: "Monitor and manage update requests" },
    ],
  },
  {
    group: "Transport & Change",
    color: "rgba(245,158,11,.10)",
    border: "rgba(245,158,11,.32)",
    items: [
      { code: "STMS", label: "Transport Mgmt System", desc: "Configure routes, import queues, and releases" },
      { code: "SE09", label: "Workbench Organiser", desc: "Create and manage workbench change requests" },
      { code: "SE10", label: "Customising Organiser", desc: "Manage customising transport requests" },
      { code: "SCCL", label: "Local Client Copy", desc: "Copy client within the same system" },
      { code: "SCC8", label: "Client Export", desc: "Export client data to a transport request" },
    ],
  },
  {
    group: "User & Security",
    color: "rgba(139,92,246,.10)",
    border: "rgba(139,92,246,.30)",
    items: [
      { code: "SU01", label: "User Maintenance", desc: "Create, lock, and maintain user master records" },
      { code: "SU10", label: "Mass User Mgmt", desc: "Bulk user operations and password resets" },
      { code: "PFCG", label: "Profile Generator", desc: "Create and maintain roles and authorisation profiles" },
      { code: "SU53", label: "Auth Check Display", desc: "Show last failed authorisation check for a user" },
      { code: "SM19", label: "Security Audit Config", desc: "Configure SAP Security Audit Log filters" },
    ],
  },
  {
    group: "Performance & HANA",
    color: "rgba(239,68,68,.08)",
    border: "rgba(239,68,68,.28)",
    items: [
      { code: "ST05", label: "SQL Trace", desc: "Capture and analyse database performance at runtime" },
      { code: "ST12", label: "ABAP Trace", desc: "Runtime analysis with hit counts and times" },
      { code: "RZ10", label: "Profile Maintenance", desc: "Edit and activate instance and default profiles" },
      { code: "DB02", label: "Table / Index Monitor", desc: "Missing indexes, space statistics, and table growth" },
      { code: "SM36", label: "Background Job Def.", desc: "Schedule background jobs and job chains" },
    ],
  },
  {
    group: "System Configuration",
    color: "rgba(47,106,74,.10)",
    border: "rgba(47,106,74,.28)",
    items: [
      { code: "SMICM", label: "ICM Monitor", desc: "Internet Communication Manager — HTTP/S threads" },
      { code: "BD54", label: "Logical Systems", desc: "Define logical system names for ALE/IDocs" },
      { code: "SM59", label: "RFC Destinations", desc: "Configure RFC connections to remote systems" },
      { code: "SICK", label: "Installation Check", desc: "Verify system installation consistency" },
      { code: "SPAM", label: "Support Pkg Manager", desc: "Import ABAP support packages and patches" },
    ],
  },
] as const;

const CHECKLIST = [
  {
    area: "Daily",
    color: "rgba(79,184,178,.12)",
    border: "rgba(79,184,178,.28)",
    items: [
      "Check SM21 system log for errors",
      "Review SM50 / SM66 for stuck work processes",
      "Confirm nightly backup completed (HANA Studio / DBA Cockpit)",
      "Review failed background jobs in SM37",
    ],
  },
  {
    area: "Weekly",
    color: "rgba(245,158,11,.10)",
    border: "rgba(245,158,11,.30)",
    items: [
      "Review transport import queue in STMS",
      "Check DB02 for missing indexes or growing tables",
      "Review Security Audit Log (SM20) for anomalies",
      "Verify spool overflow in SP01",
    ],
  },
  {
    area: "Before Transport",
    color: "rgba(139,92,246,.10)",
    border: "rgba(139,92,246,.30)",
    items: [
      "Confirm DEV tests passed in system test",
      "Check QA import queue is current",
      "Verify no open dependent transports exist",
      "Create system snapshot / backup PRD before import",
    ],
  },
] as const;

// ── Page ──────────────────────────────────────────────────────────────────────

function BasisHub() {
  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(100,116,139,.28),transparent_65%)]" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(71,85,105,.18),transparent_65%)]" />

        <div className="relative">
          <span className="island-kicker mb-3 block">Role · Basis Administrator</span>
          <h1 className="display-title mb-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--sea-ink)] sm:text-5xl">
            Manage, secure, and scale<br />
            <span className="text-slate-500">your SAP landscape.</span>
          </h1>
          <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
            From HANA memory architecture to transport management and security hardening — this is your reference centre for SAP Basis administration. System areas, transaction quick reference, monitoring checklists, and configuration docs in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/docs/admin/hana-architecture"
              className="rounded-full bg-[var(--brand-btn)] dark-text px-6 py-3 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
            >
              Read admin docs
            </Link>
            <Link
              to="/courses"
              className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-6 py-3 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95]"
            >
              View courses
            </Link>
          </div>
        </div>
      </section>

      {/* Entry points */}
      <section className="mt-12">
        <p className="island-kicker mb-4">Where to start</p>
        <div className="grid gap-4 sm:grid-cols-3">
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

      {/* System areas */}
      <section className="mt-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="island-kicker mb-1">System areas</p>
            <h2 className="text-2xl font-bold text-[var(--sea-ink)]">Basis knowledge domains</h2>
          </div>
          <Link
            to="/docs/admin/hana-architecture"
            className="flex items-center gap-1 text-sm font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
          >
            All admin docs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((a) => (
            <Link
              key={a.href}
              to={a.href as any}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] no-underline transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div
                className="flex h-20 items-center justify-center text-3xl"
                style={{ background: a.bg }}
              >
                {a.emoji}
              </div>
              <div className="flex-1 p-4">
                <span className="mb-1 block text-sm font-semibold text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
                  {a.title}
                </span>
                <span className="block text-xs leading-snug text-[var(--sea-ink-soft)]">
                  {a.desc}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Transaction reference */}
      <section className="mt-14">
        <p className="island-kicker mb-1">Quick reference</p>
        <h2 className="mb-6 text-2xl font-bold text-[var(--sea-ink)]">
          Essential Basis transactions
        </h2>
        <div className="space-y-6">
          {TCODE_GROUPS.map((grp) => (
            <div key={grp.group}>
              <h3
                className="mb-3 inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]"
                style={{ background: grp.color, borderColor: grp.border }}
              >
                {grp.group}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {grp.items.map((t) => (
                  <article
                    key={t.code}
                    className="flex items-start gap-4 rounded-2xl border p-4 transition hover:-translate-y-0.5"
                    style={{ background: grp.color, borderColor: grp.border }}
                  >
                    <span
                      className="shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-sm font-bold text-[var(--sea-ink)]"
                      style={{ background: grp.border }}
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
            </div>
          ))}
        </div>
      </section>

      {/* Admin checklists */}
      <section className="mt-14">
        <p className="island-kicker mb-1">Admin checklists</p>
        <h2 className="mb-6 text-2xl font-bold text-[var(--sea-ink)]">
          Routine health checks
        </h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {CHECKLIST.map((cl) => (
            <article
              key={cl.area}
              className="rounded-2xl border p-5"
              style={{ background: cl.color, borderColor: cl.border }}
            >
              <h3
                className="mb-4 inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]"
                style={{ background: cl.border }}
              >
                {cl.area}
              </h3>
              <ul className="space-y-2.5">
                {cl.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--sea-ink-soft)]">
                    <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-[var(--line)] bg-[var(--surface-strong)]/60" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="island-shell mt-14 rounded-[2rem] px-8 py-12 text-center">
        <h2 className="mb-3 text-2xl font-bold text-[var(--sea-ink)]">
          Go deeper on SAP administration
        </h2>
        <p className="mx-auto mb-7 max-w-lg text-[var(--sea-ink-soft)]">
          The admin reference docs cover HANA architecture, transport management, security hardening, and performance tuning in full — all free.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/docs/admin/hana-architecture"
            className="rounded-full bg-[var(--brand-btn)] dark-text px-8 py-3.5 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
          >
            Read admin docs
          </Link>
          <Link
            to="/courses"
            className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-8 py-3.5 text-base font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95]"
          >
            Browse courses
          </Link>
        </div>
      </section>
    </main>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, GraduationCap, Settings2 } from "lucide-react";

export const Route = createFileRoute("/functional")({
  head: () => ({
    meta: [
      { title: "Functional Consultant Hub — bplean" },
      {
        name: "description",
        content:
          "Your SAP functional consultant entry point. MM, SD, FI/CO, HR — module overviews, business processes, key transactions, and reference docs.",
      },
      { property: "og:title", content: "Functional Consultant Hub" },
      {
        property: "og:description",
        content:
          "Deep-dive into MM, SD, FI/CO, HR — configuration guides, process flows, and transaction quick reference.",
      },
      { property: "og:url", content: "https://bplean.com/functional" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/functional" }],
  }),
  component: FunctionalHub,
});

// ── Data ──────────────────────────────────────────────────────────────────────

const ENTRY_POINTS = [
  {
    icon: <GraduationCap className="h-7 w-7" />,
    label: "Courses",
    desc: "Guided learning paths covering end-to-end SAP module configuration",
    href: "/courses",
    bg: "linear-gradient(135deg,rgba(79,184,178,.22) 0%,rgba(50,143,151,.12) 100%)",
    color: "text-[var(--lagoon-deep)]",
  },
  {
    icon: <Settings2 className="h-7 w-7" />,
    label: "Module Docs",
    desc: "Configuration guides, process flows, and customising deep-dives",
    href: "/docs/functional/mm-overview",
    bg: "linear-gradient(135deg,rgba(47,106,74,.22) 0%,rgba(34,197,94,.08) 100%)",
    color: "text-[var(--palm)]",
  },
  {
    icon: <BookOpen className="h-7 w-7" />,
    label: "Reference",
    desc: "Table & transaction search, BAPI catalogues, and integration reference",
    href: "/reference",
    bg: "linear-gradient(135deg,rgba(99,102,241,.18) 0%,rgba(79,70,229,.08) 100%)",
    color: "text-indigo-500",
  },
] as const;

const MODULES = [
  {
    abbr: "MM",
    title: "Materials Management",
    desc: "Procurement, inventory management, invoice verification, and vendor master data — the backbone of supply chain in SAP.",
    href: "/docs/functional/mm-overview",
    bg: "linear-gradient(135deg,rgba(79,184,178,.24) 0%,rgba(50,143,151,.14) 100%)",
    border: "rgba(79,184,178,.35)",
    abbrColor: "text-[var(--lagoon-deep)]",
    highlights: ["Purchasing", "Inventory Mgmt", "Invoice Verify", "MRP"],
    tcodes: ["ME21N", "MIGO", "MIRO", "MB1A", "ME2M", "MMBE"],
  },
  {
    abbr: "SD",
    title: "Sales & Distribution",
    desc: "Order-to-cash cycle — from sales orders and delivery to billing and credit management.",
    href: "/docs/functional/sd-overview",
    bg: "linear-gradient(135deg,rgba(59,130,246,.18) 0%,rgba(37,99,235,.08) 100%)",
    border: "rgba(59,130,246,.35)",
    abbrColor: "text-blue-500",
    highlights: ["Sales Orders", "Delivery", "Billing", "Pricing"],
    tcodes: ["VA01", "VA02", "VF01", "VL01N", "VK11", "VD01"],
  },
  {
    abbr: "FI",
    title: "Financial Accounting",
    desc: "General ledger, accounts payable, accounts receivable, asset accounting, and period-end closing.",
    href: "/docs/functional/fi-overview",
    bg: "linear-gradient(135deg,rgba(239,68,68,.14) 0%,rgba(185,28,28,.06) 100%)",
    border: "rgba(239,68,68,.35)",
    abbrColor: "text-red-500",
    highlights: ["General Ledger", "AP / AR", "Asset Accounting", "Bank Accounting"],
    tcodes: ["FB01", "FB60", "F110", "FK01", "FD01", "FS10N"],
  },
  {
    abbr: "CO",
    title: "Controlling",
    desc: "Cost center accounting, profit center, internal orders, product costing, and CO-PA profitability.",
    href: "/docs/functional/co-overview",
    bg: "linear-gradient(135deg,rgba(245,158,11,.18) 0%,rgba(217,119,6,.08) 100%)",
    border: "rgba(245,158,11,.38)",
    abbrColor: "text-amber-600",
    highlights: ["Cost Centers", "Profit Centers", "Internal Orders", "CO-PA"],
    tcodes: ["KS01", "KE51", "KO01", "KSB1", "S_ALR_87013611"],
  },
  {
    abbr: "HR",
    title: "Human Resources",
    desc: "Personnel administration, organisational management, payroll, time management, and e-recruiting.",
    href: "/modules/hr",
    bg: "linear-gradient(135deg,rgba(139,92,246,.18) 0%,rgba(109,40,217,.08) 100%)",
    border: "rgba(139,92,246,.35)",
    abbrColor: "text-violet-500",
    highlights: ["Personnel Admin", "Org Mgmt", "Payroll", "Time Mgmt"],
    tcodes: ["PA20", "PA30", "PP01", "PT60", "PC00_M99_CWTR"],
  },
  {
    abbr: "EWM",
    title: "Extended Warehouse Mgmt",
    desc: "Advanced warehouse operations — putaway strategies, wave picking, handling units, and yard management.",
    href: "/docs/functional/ewm-overview",
    bg: "linear-gradient(135deg,rgba(210,140,50,.18) 0%,rgba(180,100,20,.08) 100%)",
    border: "rgba(210,140,50,.35)",
    abbrColor: "text-orange-500",
    highlights: ["Putaway", "Wave Picking", "Handling Units", "Yard Mgmt"],
    tcodes: ["/SCWM/MON", "/SCWM/PRDI", "/SCWM/TO_INP", "/SCWM/PACK"],
  },
] as const;

const PROCESSES = [
  {
    id: "p2p",
    title: "Procure-to-Pay",
    abbr: "P2P",
    desc: "From purchase requisition to vendor payment",
    color: "rgba(79,184,178,.12)",
    border: "rgba(79,184,178,.28)",
    steps: [
      { code: "ME51N", label: "Purchase Requisition" },
      { code: "ME21N", label: "Purchase Order" },
      { code: "MIGO", label: "Goods Receipt" },
      { code: "MIRO", label: "Invoice Receipt" },
      { code: "F110", label: "Payment Run" },
    ],
  },
  {
    id: "o2c",
    title: "Order-to-Cash",
    abbr: "O2C",
    desc: "From sales inquiry to customer payment",
    color: "rgba(59,130,246,.10)",
    border: "rgba(59,130,246,.28)",
    steps: [
      { code: "VA21", label: "Quotation" },
      { code: "VA01", label: "Sales Order" },
      { code: "VL01N", label: "Delivery" },
      { code: "VF01", label: "Billing Doc" },
      { code: "F28", label: "Post Incoming Pmt" },
    ],
  },
  {
    id: "r2r",
    title: "Record-to-Report",
    abbr: "R2R",
    desc: "From journal entry to financial statement",
    color: "rgba(239,68,68,.08)",
    border: "rgba(239,68,68,.25)",
    steps: [
      { code: "FB01", label: "Post Journal Entry" },
      { code: "F.05", label: "Foreign Curr. Reval." },
      { code: "F.16", label: "Year-End Carry Fwd" },
      { code: "F.01", label: "Financial Statements" },
      { code: "S_ALR_*", label: "Reporting" },
    ],
  },
] as const;

// ── Page ──────────────────────────────────────────────────────────────────────

function FunctionalHub() {
  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,.28),transparent_65%)]" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(34,197,94,.14),transparent_65%)]" />

        <div className="relative">
          <span className="island-kicker mb-3 block">Role · Functional Consultant</span>
          <h1 className="display-title mb-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--sea-ink)] sm:text-5xl">
            Configure, optimise, and own<br />
            <span className="text-[var(--palm)]">your SAP modules.</span>
          </h1>
          <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
            From procurement and logistics to finance and HR — this is your reference point for SAP functional knowledge. Module overviews, end-to-end process flows, configuration guides, and the key transactions you use every day.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/docs/functional/mm-overview"
              className="rounded-full bg-[var(--brand-btn)] px-6 py-3 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
            >
              Browse module docs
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

      {/* SAP Modules */}
      <section className="mt-14">
        <p className="island-kicker mb-1">SAP modules</p>
        <h2 className="mb-6 text-2xl font-bold text-[var(--sea-ink)]">Your functional domain</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <article
              key={m.abbr}
              className="flex flex-col overflow-hidden rounded-2xl border transition-all hover:-translate-y-0.5 hover:shadow-lg"
              style={{ borderColor: m.border }}
            >
              {/* Visual image strip */}
              <div
                className="flex h-28 flex-col items-center justify-center gap-1"
                style={{ background: m.bg }}
              >
                <span className={`font-mono text-3xl font-black tracking-tight ${m.abbrColor}`}>
                  {m.abbr}
                </span>
                <span className="text-xs font-semibold text-[var(--sea-ink-soft)]">{m.title}</span>
              </div>

              <div className="flex flex-1 flex-col bg-[var(--surface-strong)] p-5">
                <p className="mb-4 text-sm leading-relaxed text-[var(--sea-ink-soft)]">{m.desc}</p>

                {/* Highlights */}
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {m.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--sea-ink-soft)]"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                {/* Key transactions */}
                <div className="mb-4">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[var(--sea-ink-soft)] opacity-70">
                    Key Transactions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {m.tcodes.map((tc) => (
                      <span
                        key={tc}
                        className="rounded border px-2 py-0.5 font-mono text-xs font-semibold text-[var(--sea-ink)]"
                        style={{ background: m.bg, borderColor: m.border }}
                      >
                        {tc}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  to={m.href as any}
                  className="mt-auto flex items-center gap-1 text-sm font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
                >
                  {m.abbr} documentation <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Business processes */}
      <section className="mt-14">
        <p className="island-kicker mb-1">Business processes</p>
        <h2 className="mb-6 text-2xl font-bold text-[var(--sea-ink)]">End-to-end process flows</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {PROCESSES.map((proc) => (
            <article
              key={proc.id}
              className="rounded-2xl border p-5 transition hover:-translate-y-0.5"
              style={{ background: proc.color, borderColor: proc.border }}
            >
              {/* Header */}
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="rounded-xl px-3 py-1.5 font-mono text-sm font-black text-[var(--sea-ink)]"
                  style={{ background: proc.border }}
                >
                  {proc.abbr}
                </span>
                <div>
                  <p className="font-semibold text-[var(--sea-ink)]">{proc.title}</p>
                  <p className="text-xs text-[var(--sea-ink-soft)]">{proc.desc}</p>
                </div>
              </div>

              {/* Steps as chain */}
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

      {/* CTA */}
      <section className="island-shell mt-14 rounded-[2rem] px-8 py-12 text-center">
        <h2 className="mb-3 text-2xl font-bold text-[var(--sea-ink)]">
          Deepen your functional knowledge
        </h2>
        <p className="mx-auto mb-7 max-w-lg text-[var(--sea-ink-soft)]">
          Start a guided course or dive straight into module documentation — everything is free and written for practising consultants.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/courses"
            className="rounded-full bg-[var(--brand-btn)] px-8 py-3.5 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
          >
            Browse courses
          </Link>
          <Link
            to="/docs/functional/mm-overview"
            className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-8 py-3.5 text-base font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95]"
          >
            Module reference
          </Link>
        </div>
      </section>
    </main>
  );
}

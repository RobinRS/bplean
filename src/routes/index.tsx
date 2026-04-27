import { createFileRoute, Link } from "@tanstack/react-router";
import { getActiveSponsors } from "#/server/sponsors";
import { bookOf } from "#/lib/docs";

export const Route = createFileRoute("/")({
  loader: () => getActiveSponsors(),
  head: () => ({
    meta: [
      { title: 'bplean — Learn SAP End-to-End, Free' },
      { name: 'description', content: 'Free, open-source SAP learning platform for end users, functional consultants, developers, and administrators. Courses, reference docs, and hands-on labs.' },
      { property: 'og:title', content: 'bplean — Learn SAP End-to-End, Free' },
      { property: 'og:description', content: 'Navigate the full SAP world — MM, SD, EWM, FI/CO, ABAP development, HANA administration, and more. Free, open-source, no SAP licence required.' },
      { property: 'og:url', content: 'https://bplean.com/' },
    ],
    links: [{ rel: 'canonical', href: 'https://bplean.com/' }],
  }),
  component: LandingPage,
});

// ── Data ─────────────────────────────────────────────────────────────────────

const AUDIENCES = [
  {
    icon: "👤",
    title: "End Users",
    desc: "Navigate SAP transactions, understand document flows, and get productive fast — no technical background required.",
    color: "rgba(79,184,178,0.10)",
    border: "rgba(79,184,178,0.25)",
    href: "/docs/functional/mm-overview",
  },
  {
    icon: "⚙️",
    title: "Functional Consultants",
    desc: "Deep-dive into MM, SD, EWM, FI/CO — configuration, process flows, and best practices for each module.",
    color: "rgba(47,106,74,0.10)",
    border: "rgba(47,106,74,0.24)",
    href: "/functional",
  },
  {
    icon: "💻",
    title: "ABAP Developers",
    desc: "Learn the ABAP language from first principles through OOP, Open SQL, CDS views, and HANA-native development.",
    color: "rgba(100,149,237,0.10)",
    border: "rgba(100,149,237,0.24)",
    href: "/developer",
  },
  {
    icon: "🛡️",
    title: "Administrators",
    desc: "Master HANA architecture, transport management, background processing, data aging, and system performance.",
    color: "rgba(139,92,246,0.10)",
    border: "rgba(139,92,246,0.24)",
    href: "/basis",
  },
] as const;

const SAP_TOPICS = [
  {
    id: "mm",
    label: "Materials Management",
    abbr: "MM",
    desc: "Procurement, inventory, invoice verification, and vendor management",
    color: "rgba(79,184,178,0.12)",
    border: "rgba(79,184,178,0.28)",
    moduleId: "mm",
  },
  {
    id: "sd",
    label: "Sales & Distribution",
    abbr: "SD",
    desc: "Order-to-cash, pricing conditions, billing, and customer management",
    color: "rgba(47,106,74,0.10)",
    border: "rgba(47,106,74,0.24)",
    moduleId: "sd",
  },
  {
    id: "ewm",
    label: "Ext. Warehouse Mgmt",
    abbr: "EWM",
    desc: "Putaway strategies, wave picking, handling units, and yard management",
    color: "rgba(210,140,50,0.10)",
    border: "rgba(210,140,50,0.24)",
    moduleId: "ewm",
  },
  {
    id: "fi-co",
    label: "Finance & Controlling",
    abbr: "FI/CO",
    desc: "General ledger, accounts payable/receivable, cost centers, and CO-PA",
    color: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.22)",
    moduleId: "fi",
  },
  {
    id: "abap",
    label: "ABAP Development",
    abbr: "ABAP",
    desc: "Language basics, OOP, Open SQL, CDS views, and HANA-native programming",
    color: "rgba(100,149,237,0.10)",
    border: "rgba(100,149,237,0.24)",
    moduleId: "abap",
  },
  {
    id: "hana-admin",
    label: "HANA & Administration",
    abbr: "BASIS",
    desc: "HANA architecture, transport management, data aging, and system tuning",
    color: "rgba(139,92,246,0.10)",
    border: "rgba(139,92,246,0.24)",
    moduleId: "basis",
  },
] satisfies Array<{ id: string; label: string; abbr: string; desc: string; color: string; border: string; moduleId: string }>;

const FEATURES = [
  {
    icon: "📚",
    title: "Structured Courses",
    desc: "Step-by-step learning paths from beginner to expert across all SAP areas.",
  },
  {
    icon: "📖",
    title: "Reference Documentation",
    desc: "Deep-dive docs for developers, functional consultants, and Basis administrators.",
  },
  {
    icon: "⚡",
    title: "Live ABAP Playground",
    desc: "Run ABAP code directly in your browser — no SAP system required.",
  },
  {
    icon: "🔍",
    title: "Code Examples",
    desc: "Categorised, runnable ABAP snippets for internal tables, BAPIs, ALV, RAP, and more.",
  },
  {
    icon: "🎓",
    title: "Community Tutorials",
    desc: "In-depth tutorials written by SAP professionals from across the ecosystem.",
  },
  {
    icon: "🆓",
    title: "Completely Free",
    desc: "Open-source and self-hostable. No paywalls, no subscriptions — ever.",
  },
] as const;

// ── Page ─────────────────────────────────────────────────────────────────────

function LandingPage() {
  const sponsors = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-16 pt-12">
      {/* Hero */}
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.28),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.16),transparent_66%)]" />

        <p className="island-kicker mb-3">Open-source · Free · Community-driven</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl font-bold leading-[1.04] tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Navigate the{" "}
          <span className="text-[var(--lagoon-deep)]">SAP world.</span>
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          From MM and SD to ABAP development, HANA administration, and
          everything in between — one platform for end users, consultants,
          developers, and admins. Free, open-source, no SAP licence needed.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/docs/$book/$slug"
            params={{ book: bookOf("mm-overview"), slug: "mm-overview" }}
            className="rounded-full bg-[var(--brand-btn)] dark-text px-6 py-3 text-white font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
          >
            Explore docs
          </Link>
          <Link
            to="/courses"
            className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-6 py-3 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95] hover:brightness-[0.92] dark:hover:brightness-[1.1]"
          >
            Browse courses
          </Link>
        </div>
      </section>

      {/* Audience cards */}
      <section className="mt-12">
        <div className="mb-6 text-center">
          <p className="island-kicker mb-1">Who is this for?</p>
          <h2 className="text-2xl font-bold text-[var(--sea-ink)]">
            Built for every SAP role
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map(({ icon, title, desc, color, border, href }) => (
            <Link
              key={title}
              to={href as any}
              className="group block rounded-2xl border p-5 no-underline transition hover:-translate-y-0.5"
              style={{ background: color, borderColor: border }}
            >
              <span className="mb-3 block text-2xl">{icon}</span>
              <h3 className="mb-1.5 text-base font-semibold text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
                {title}
              </h3>
              <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* SAP topic grid */}
      <section className="mt-14">
        <div className="mb-6 text-center">
          <p className="island-kicker mb-1">Topics</p>
          <h2 className="text-2xl font-bold text-[var(--sea-ink)]">
            Explore SAP modules &amp; disciplines
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SAP_TOPICS.map(({ id, label, abbr, desc, color, border, moduleId }) => (
            <Link
              key={id}
              to="/modules/$id"
              params={{ id: moduleId }}
              className="group relative block rounded-2xl border p-6 no-underline transition hover:-translate-y-0.5"
              style={{ background: color, borderColor: border }}
            >
              <span className="absolute right-4 top-4 rounded-full bg-[rgba(23,58,64,0.07)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
                {abbr}
              </span>
              <h3 className="mb-1.5 pr-10 text-base font-semibold text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
                {label}
              </h3>
              <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="mt-14">
        <h2 className="mb-6 text-center text-2xl font-bold text-[var(--sea-ink)]">
          Everything you need
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon, title, desc }, i) => (
            <article
              key={title}
              className="island-shell rise-in rounded-2xl p-5"
              style={{ animationDelay: `${i * 60 + 80}ms` }}
            >
              <span className="mb-3 block text-2xl">{icon}</span>
              <h3 className="mb-1.5 text-base font-semibold text-[var(--sea-ink)]">
                {title}
              </h3>
              <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Sponsor strip */}
      <section className="mt-14">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)] opacity-60">
          Supported by
        </p>
        <div className="island-shell flex flex-wrap items-center justify-center gap-8 rounded-2xl px-8 py-6">
          {sponsors.length > 0 ? (
            sponsors.map((s) => {
              const logo = s.logoUrl ? (
                <img
                  src={s.logoUrl}
                  alt={s.company}
                  className="max-h-10 max-w-[140px] object-contain opacity-70 transition hover:opacity-100"
                />
              ) : (
                <span className="text-sm font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]">
                  {s.company}
                </span>
              );
              return s.websiteUrl ? (
                <a
                  key={s.id}
                  href={s.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-underline"
                >
                  {logo}
                </a>
              ) : (
                <span key={s.id}>{logo}</span>
              );
            })
          ) : (
            <span className="text-sm text-[var(--sea-ink-soft)] opacity-50">
              Your company here —{" "}
              <Link
                to="/sponsors"
                className="text-[var(--lagoon-deep)] no-underline hover:underline"
              >
                become a sponsor
              </Link>
            </span>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="island-shell mt-14 rounded-[2rem] px-8 py-12 text-center">
        <h2 className="mb-3 text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl">
          Ready to master SAP?
        </h2>
        <p className="mx-auto mb-7 max-w-lg text-[var(--sea-ink-soft)]">
          Join thousands of SAP professionals learning for free. No credit card,
          no SAP licence needed.
        </p>
        <Link
          to="/signup"
          className="rounded-full bg-[var(--brand-btn)] dark-text px-8 py-3.5 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
        >
          Create free account
        </Link>
      </section>
    </main>
  );
}

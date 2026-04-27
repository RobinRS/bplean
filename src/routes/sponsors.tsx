import { createFileRoute, Link } from "@tanstack/react-router";
import { getActiveSponsors } from "#/server/sponsors";
import { Heart, Star, Award, Shield } from "lucide-react";

// ── Route ─────────────────────────────────────────────────────────────────────

export const Route = createFileRoute("/sponsors")({
  loader: () => getActiveSponsors(),
  head: () => ({
    meta: [
      { title: "Sponsors — bplean" },
      {
        name: "description",
        content:
          "Support bplean and help keep free ABAP education alive. Meet our sponsors and learn how to become one.",
      },
      { property: "og:title", content: "Sponsors — bplean" },
      { property: "og:url", content: "https://bplean.com/sponsors" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/sponsors" }],
  }),
  component: SponsorsPage,
});

// ── Tier metadata ─────────────────────────────────────────────────────────────

type Tier = "platinum" | "gold" | "silver" | "bronze";

const TIER_META: Record<
  Tier,
  { label: string; icon: React.ReactNode; bg: string; border: string; text: string }
> = {
  platinum: {
    label: "Platinum",
    icon: <Award className="h-4 w-4" />,
    bg: "rgba(200,200,220,0.15)",
    border: "rgba(180,180,210,0.4)",
    text: "text-[#6b6b9a]",
  },
  gold: {
    label: "Gold",
    icon: <Star className="h-4 w-4" />,
    bg: "rgba(255,215,0,0.1)",
    border: "rgba(200,160,30,0.35)",
    text: "text-[#8a6a00]",
  },
  silver: {
    label: "Silver",
    icon: <Shield className="h-4 w-4" />,
    bg: "rgba(180,180,180,0.1)",
    border: "rgba(150,150,150,0.3)",
    text: "text-[var(--sea-ink-soft)]",
  },
  bronze: {
    label: "Bronze",
    icon: <Heart className="h-4 w-4" />,
    bg: "rgba(180,100,40,0.08)",
    border: "rgba(160,80,30,0.25)",
    text: "text-[#8a4a1a]",
  },
};

// ── Sponsor card ──────────────────────────────────────────────────────────────

function SponsorCard({
  company,
  logoUrl,
  websiteUrl,
  tier,
}: {
  company: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  tier: Tier;
}) {
  const meta = TIER_META[tier];
  const inner = (
    <div
      className="flex min-h-[80px] items-center justify-center rounded-2xl border p-6 transition hover:shadow-md"
      style={{ background: meta.bg, borderColor: meta.border }}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={company}
          className="max-h-14 max-w-[180px] object-contain"
        />
      ) : (
        <span className="text-lg font-bold text-[var(--sea-ink)]">{company}</span>
      )}
    </div>
  );

  if (websiteUrl) {
    return (
      <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className="no-underline">
        {inner}
      </a>
    );
  }
  return inner;
}

// ── Page ──────────────────────────────────────────────────────────────────────

const TIERS: Tier[] = ["platinum", "gold", "silver", "bronze"];

function SponsorsPage() {
  const rows = Route.useLoaderData();

  const byTier = TIERS.reduce<Record<Tier, typeof rows>>(
    (acc, t) => {
      acc[t] = rows.filter((r) => r.tier === t);
      return acc;
    },
    { platinum: [], gold: [], silver: [], bronze: [] }
  );

  return (
    <main className="page-wrap px-4 pb-20 pt-12">
      {/* Header */}
      <div className="mb-14 text-center">
        <p className="island-kicker mb-2">Community support</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Our Sponsors
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[var(--sea-ink-soft)]">
          bplean is free and open-source. The organisations below help
          keep it that way — funding hosting, content, and development so the
          global ABAP community can learn without paywalls.
        </p>
      </div>

      {/* Sponsor tiers */}
      {rows.length > 0 ? (
        <div className="space-y-14">
          {TIERS.map((tier) => {
            const list = byTier[tier];
            if (list.length === 0) return null;
            const meta = TIER_META[tier];
            return (
              <section key={tier}>
                <div className={`mb-6 flex items-center gap-2 ${meta.text}`}>
                  {meta.icon}
                  <h2 className="text-sm font-bold uppercase tracking-widest">
                    {meta.label} Sponsors
                  </h2>
                </div>
                <div
                  className={`grid gap-5 ${
                    tier === "platinum"
                      ? "grid-cols-1 sm:grid-cols-2"
                      : tier === "gold"
                        ? "grid-cols-2 sm:grid-cols-3"
                        : "grid-cols-2 sm:grid-cols-4"
                  }`}
                >
                  {list.map((s) => (
                    <SponsorCard
                      key={s.id}
                      company={s.company}
                      logoUrl={s.logoUrl ?? null}
                      websiteUrl={s.websiteUrl ?? null}
                      tier={s.tier as Tier}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Empty state */
        <div className="mb-14 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-[var(--line)] bg-[var(--surface)] py-20 text-center">
          <span className="text-4xl">🌱</span>
          <p className="text-lg font-semibold text-[var(--sea-ink)]">
            No sponsors yet — be the first!
          </p>
          <p className="max-w-md text-sm text-[var(--sea-ink-soft)]">
            Your company logo could live here, seen by thousands of ABAP
            developers worldwide. Reach out via GitHub or email.
          </p>
        </div>
      )}

      {/* Become a sponsor CTA */}
      <div className="mx-auto mt-16 max-w-2xl rounded-3xl border border-[var(--chip-line)] bg-[var(--chip-bg)] px-8 py-12 text-center shadow-[0_8px_32px_rgba(30,90,72,0.08)]">
        <h2 className="mb-3 text-xl font-bold text-[var(--sea-ink)]">
          Become a Sponsor
        </h2>
        <p className="mb-6 text-sm text-[var(--sea-ink-soft)]">
          Sponsorships start at any level. Your support directly funds free
          ABAP education — no paywall, no subscription, forever open-source.
          Get your logo in front of thousands of SAP developers every month.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href="https://github.com/sponsors"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-btn)] px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:opacity-90"
          >
            <Heart className="h-4 w-4" />
            Sponsor on GitHub
          </a>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
          >
            Learn more
          </Link>
        </div>

        {/* Tier breakdown */}
        <div className="mt-10 grid grid-cols-2 gap-4 text-left sm:grid-cols-4">
          {TIERS.map((tier) => {
            const meta = TIER_META[tier];
            const prices: Record<Tier, string> = {
              platinum: "$500+/mo",
              gold: "$200/mo",
              silver: "$75/mo",
              bronze: "$25/mo",
            };
            return (
              <div
                key={tier}
                className="rounded-xl border p-3"
                style={{ background: meta.bg, borderColor: meta.border }}
              >
                <div className={`mb-1 flex items-center gap-1.5 ${meta.text}`}>
                  {meta.icon}
                  <span className="text-xs font-bold uppercase tracking-wide">
                    {meta.label}
                  </span>
                </div>
                <p className="text-lg font-bold text-[var(--sea-ink)]">
                  {prices[tier]}
                </p>
                <p className="text-[10px] text-[var(--sea-ink-soft)]">
                  Logo on site + README
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

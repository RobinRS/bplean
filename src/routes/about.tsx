import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: 'About bplean — Free Open-Source ABAP Learning Platform' },
      { name: 'description', content: 'bplean is a free, open-source platform for learning SAP ABAP development. Structured courses, live playground, and reference docs — no SAP system required.' },
      { property: 'og:title', content: 'About bplean' },
      { property: 'og:description', content: 'Free, open-source ABAP learning for everyone. No SAP system, no paywalls.' },
      { property: 'og:url', content: 'https://bplean.com/about' },
    ],
    links: [{ rel: 'canonical', href: 'https://bplean.com/about' }],
  }),
  component: About,
})

function About() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rise-in rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">About</p>
        <h1 className="display-title mb-4 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Built for ABAP learners, by ABAP developers.
        </h1>
        <p className="mb-4 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          bplean is a free, open-source learning platform for SAP ABAP development. Our
          mission is to make ABAP education accessible to everyone — without a SAP system,
          without a subscription, and without paywalls.
        </p>
        <p className="mb-4 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          The platform is built with TanStack Start, React 19, SQLite, and the{' '}
          <a href="https://github.com/abaplint/abaplint" className="text-[var(--lagoon-deep)] hover:underline" target="_blank" rel="noopener noreferrer">
            OpenABAP
          </a>{' '}
          runtime — which lets you run real ABAP code directly in your browser. Every course,
          lesson, and playground example is completely free, and the source code is open for
          community contributions.
        </p>
        <p className="mb-8 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          Whether you are an ABAP beginner taking your first steps, a developer transitioning from
          classic ABAP to modern S/4HANA programming, or an experienced engineer who wants a quick
          reference — bplean is here for you.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/courses"
            className="rounded-full bg-[var(--brand-btn)] px-6 py-3 text-base font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] hover:shadow-lg"
          >
            Browse courses
          </Link>
          <a
            href="https://github.com/abap-academy/abap-academy"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[var(--secondary-border)] bg-[var(--chip-bg)] px-6 py-3 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:brightness-[0.95]"
          >
            View on GitHub
          </a>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { icon: '🆓', title: 'Always free', desc: 'No paywalls, no subscriptions. Open-source and self-hostable.' },
          { icon: '⚡', title: 'Run in browser', desc: 'Execute real ABAP code without a SAP system, powered by OpenABAP.' },
          { icon: '🤝', title: 'Community-driven', desc: 'Content and code contributions welcome from the global SAP community.' },
        ].map(({ icon, title, desc }) => (
          <article key={title} className="island-shell rounded-2xl p-5">
            <span className="mb-3 block text-2xl">{icon}</span>
            <h3 className="mb-1.5 text-base font-semibold text-[var(--sea-ink)]">{title}</h3>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
          </article>
        ))}
      </section>
    </main>
  )
}

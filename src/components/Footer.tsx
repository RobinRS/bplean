import { Link } from "@tanstack/react-router";

const FOOTER_LINKS = [
  { label: "Courses", to: "/courses" },
  { label: "Tutorials", to: "/tutorials" },
  { label: "Docs", to: "/docs" },
  { label: "Modules", to: "/modules" },
  { label: "Reference", to: "/reference" },
  { label: "Examples", to: "/examples" },
  { label: "Blog", to: "/blog" },
  { label: "Projects", to: "/projects" },
  { label: "Playground", to: "/playground" },
  { label: "Sponsors", to: "/sponsors" },
] as const;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--line)] px-4 pb-14 pt-10 text-[var(--sea-ink-soft)]">
      <div className="page-wrap">
        {/* Top row */}
        <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
          {/* Brand */}
          <div className="max-w-xs">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--sea-ink)]">
              <span className="h-2 w-2 rounded-full bg-[linear-gradient(90deg,#56c6be,#7ed3bf)]" />
              bplean
            </span>
            <p className="mt-2 text-xs leading-relaxed">
              Open-source learning platform for ABAP and SAP development.
            </p>
          </div>

          {/* Nav links */}
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {FOOTER_LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Divider */}
        <div className="my-6 border-t border-[var(--line)]" />

        {/* Bottom row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs">
            &copy; {year} bplean. Open-source under MIT License.
          </p>
          <div className="flex gap-4">
            <a
              href="https://github.com/abap-academy"
              target="_blank"
              rel="noreferrer"
              className="text-xs transition hover:text-[var(--sea-ink)]"
            >
              GitHub
            </a>
          </div>
        </div>

        {/* SAP Disclaimer — non-negotiable */}
        <p className="mt-4 text-[11px] leading-relaxed text-[var(--sea-ink-soft)] opacity-70">
          bplean is an independent, community-driven open-source project.
          It is not affiliated with, sponsored by, or endorsed by SAP SE or its
          subsidiaries. SAP and ABAP are registered trademarks of SAP SE.
        </p>
      </div>
    </footer>
  );
}

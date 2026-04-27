import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Code2,
  FolderGit2,
  GraduationCap,
  Heart,
  Info,
  Play,
  Terminal,
  ChevronDown,
  Server,
  Settings2,
  ArrowRight,
  Hash,
  Layers,
  Rss,
} from "lucide-react";
import { authClient } from "#/lib/auth-client";
import UserAccount from "./UserAccount";
import GlobalSearch from "./GlobalSearch";

// ── Types ──────────────────────────────────────────────────────────────────────

interface LearnTile {
  icon: React.ReactNode;
  label: string;
  desc: string;
  href: string;
  tileBg: string;
  iconColor: string;
}

interface UserTypeLink {
  label: string;
  href: string;
}

interface UserTypeColumn {
  label: string;
  role: string;
  desc: string;
  icon: React.ReactNode;
  tileBg: string;
  iconColor: string;
  viewAllHref: string;
  links: UserTypeLink[];
}

interface SimpleItem {
  icon: React.ReactNode;
  label: string;
  desc: string;
  href: string;
}

type NavGroup =
  | { id: string; label: string; kind: "learn"; tiles: LearnTile[] }
  | { id: string; label: string; kind: "user-types"; userTypes: UserTypeColumn[] }
  | { id: string; label: string; kind: "simple"; items: SimpleItem[] };

// ── Nav data ───────────────────────────────────────────────────────────────────

const NAV_GROUPS: NavGroup[] = [
  {
    id: "learn",
    label: "Learn",
    kind: "learn",
    tiles: [
      {
        icon: <GraduationCap className="h-8 w-8" />,
        label: "Courses",
        desc: "Structured ABAP paths with hands-on exercises",
        href: "/courses",
        tileBg:
          "linear-gradient(135deg, rgba(79,184,178,0.22) 0%, rgba(50,143,151,0.14) 100%)",
        iconColor: "text-[var(--lagoon-deep)]",
      },
      {
        icon: <Play className="h-8 w-8" />,
        label: "Tutorials",
        desc: "Written guides & video walkthroughs",
        href: "/tutorials",
        tileBg:
          "linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(79,70,229,0.08) 100%)",
        iconColor: "text-indigo-500",
      },
      {
        icon: <BookOpen className="h-8 w-8" />,
        label: "Documentation",
        desc: "Language reference for all SAP user types",
        href: "/docs",
        tileBg:
          "linear-gradient(135deg, rgba(47,106,74,0.22) 0%, rgba(34,197,94,0.08) 100%)",
        iconColor: "text-[var(--palm)]",
      },
      {
        icon: <Terminal className="h-8 w-8" />,
        label: "Playground",
        desc: "Run ABAP live in the browser — no SAP system needed",
        href: "/playground",
        tileBg:
          "linear-gradient(135deg, rgba(245,158,11,0.18) 0%, rgba(217,119,6,0.08) 100%)",
        iconColor: "text-amber-600",
      },
    ],
  },
  {
    id: "reference",
    label: "Reference",
    kind: "user-types",
    userTypes: [
      {
        label: "Developer",
        role: "ABAP Developer",
        desc: "Language syntax, OOP, Open SQL, CDS views & Fiori / RAP",
        icon: <Code2 className="h-6 w-6" />,
        tileBg:
          "linear-gradient(135deg, rgba(79,184,178,0.24) 0%, rgba(50,143,151,0.14) 100%)",
        iconColor: "text-[var(--lagoon-deep)]",
        viewAllHref: "/modules/abap",
        links: [
          { label: "What is ABAP?", href: "/docs/developer/what-is-abap" },
          { label: "Data Types & Variables", href: "/docs/developer/data-types" },
          { label: "Internal Tables", href: "/docs/developer/table-types" },
          { label: "Object-Oriented ABAP", href: "/docs/developer/classes" },
          { label: "Open SQL", href: "/docs/developer/open-sql" },
          { label: "CDS Views", href: "/docs/developer/cds-views" },
          { label: "ABAP Module Overview", href: "/modules/abap" },
        ],
      },
      {
        label: "Functional",
        role: "Functional Consultant",
        desc: "Business processes across MM, SD, FI/CO and HR modules",
        icon: <Settings2 className="h-6 w-6" />,
        tileBg:
          "linear-gradient(135deg, rgba(47,106,74,0.22) 0%, rgba(34,197,94,0.10) 100%)",
        iconColor: "text-[var(--palm)]",
        viewAllHref: "/modules",
        links: [
          { label: "MM — Materials Mgmt", href: "/modules/mm" },
          { label: "SD — Sales & Distribution", href: "/modules/sd" },
          { label: "FI — Financial Accounting", href: "/modules/fi" },
          { label: "CO — Controlling", href: "/modules/co" },
          { label: "EWM — Warehouse Mgmt", href: "/modules/ewm" },
          { label: "HR — Human Capital Mgmt", href: "/modules/hr" },
        ],
      },
      {
        label: "Basis / Admin",
        role: "Basis Administrator",
        desc: "System landscape, HANA administration & transport management",
        icon: <Server className="h-6 w-6" />,
        tileBg:
          "linear-gradient(135deg, rgba(100,116,139,0.20) 0%, rgba(71,85,105,0.10) 100%)",
        iconColor: "text-slate-500",
        viewAllHref: "/modules/basis",
        links: [
          { label: "HANA Architecture", href: "/docs/admin/hana-architecture" },
          { label: "Transport Management", href: "/docs/admin/as-transport" },
          { label: "System Monitoring", href: "/docs/admin/hana-monitoring" },
          { label: "User Administration", href: "/docs/admin/hana-db-admin" },
          { label: "AS ABAP Architecture", href: "/docs/admin/as-architecture" },
          { label: "Basis Module Overview", href: "/modules/basis" },
        ],
      },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    kind: "simple",
    items: [
      {
        icon: <Layers className="h-5 w-5" />,
        label: "SAP Modules",
        desc: "Individual pages for every SAP module — MM, SD, FI, CO, HR…",
        href: "/modules",
      },
      {
        icon: <Hash className="h-5 w-5" />,
        label: "Table & TCode Search",
        desc: "Search SAP tables and transactions with cross-linked references",
        href: "/reference",
      },
      {
        icon: <Rss className="h-5 w-5" />,
        label: "Blog",
        desc: "In-depth articles on SAP development and functional configuration",
        href: "/blog",
      },
    ],
  },
  {
    id: "community",
    label: "Community",
    kind: "simple",
    items: [
      {
        icon: <FolderGit2 className="h-5 w-5" />,
        label: "Projects",
        desc: "Open-source ABAP tools & libraries",
        href: "/projects",
      },
      {
        icon: <Info className="h-5 w-5" />,
        label: "About",
        desc: "Our mission and the team behind bplean",
        href: "/about",
      },
      {
        icon: <Heart className="h-5 w-5" />,
        label: "Sponsors",
        desc: "Support free ABAP education",
        href: "/sponsors",
      },
    ],
  },
];

// ── Panel base style ───────────────────────────────────────────────────────────

const panelBase =
  "absolute top-[calc(100%+10px)] z-50 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] shadow-[0_20px_60px_rgba(23,58,64,0.18)] backdrop-blur-xl";

// ── Learn panel ────────────────────────────────────────────────────────────────

function LearnPanel({ tiles }: { tiles: LearnTile[] }) {
  const navigate = useNavigate();
  const [top, wide] = [tiles.slice(0, 3), tiles[3]];

  return (
    <div className={`${panelBase} left-0 w-[580px] p-4`}>
      {/* 3-column top row */}
      <div className="mb-3 grid grid-cols-3 gap-3">
        {top.map((tile) => (
          <button
            key={tile.href}
            onClick={() => navigate({ to: tile.href as any })}
            className="group flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-white/50 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--lagoon)]/50 hover:shadow-lg dark:bg-white/5"
          >
            {/* Image tile */}
            <div
              className="flex h-[72px] items-center justify-center"
              style={{ background: tile.tileBg }}
            >
              <span
                className={`${tile.iconColor} transition-transform duration-200 group-hover:scale-110`}
              >
                {tile.icon}
              </span>
            </div>
            {/* Text */}
            <div className="flex-1 p-3">
              <span className="block text-sm font-semibold text-[var(--sea-ink)]">
                {tile.label}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-[var(--sea-ink-soft)]">
                {tile.desc}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Wide bottom card (Playground) */}
      {wide && (
        <button
          onClick={() => navigate({ to: wide.href as any })}
          className="group flex w-full items-center overflow-hidden rounded-xl border border-[var(--line)] bg-white/50 text-left transition-all duration-200 hover:border-[var(--lagoon)]/50 hover:shadow-lg dark:bg-white/5"
        >
          <div
            className="flex h-[60px] w-[80px] shrink-0 items-center justify-center self-stretch"
            style={{ background: wide.tileBg }}
          >
            <span
              className={`${wide.iconColor} transition-transform duration-200 group-hover:scale-110`}
            >
              {wide.icon}
            </span>
          </div>
          <div className="flex-1 px-4 py-3">
            <span className="block text-sm font-semibold text-[var(--sea-ink)]">
              {wide.label}
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-[var(--sea-ink-soft)]">
              {wide.desc}
            </span>
          </div>
          <ArrowRight className="mr-4 h-4 w-4 shrink-0 text-[var(--sea-ink-soft)] opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
      )}
    </div>
  );
}

// ── Reference / user-types panel ──────────────────────────────────────────────

function UserTypesPanel({ userTypes }: { userTypes: UserTypeColumn[] }) {
  const navigate = useNavigate();

  return (
    <div className={`${panelBase} left-0 w-[680px] p-4`}>
      <div className="grid grid-cols-3 gap-3">
        {userTypes.map((col) => (
          <div key={col.label} className="flex flex-col">
            {/* User-type header card */}
            <button
              onClick={() => navigate({ to: col.viewAllHref as any })}
              className="group mb-3 overflow-hidden rounded-xl border border-[var(--line)] bg-white/50 text-left transition-all duration-200 hover:border-[var(--lagoon)]/40 hover:shadow-md dark:bg-white/5"
            >
              {/* Gradient image strip */}
              <div
                className="flex items-center gap-3 px-4 py-3"
                style={{ background: col.tileBg }}
              >
                <span className={col.iconColor}>{col.icon}</span>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
                    {col.label}
                  </span>
                  <span className="block text-sm font-semibold text-[var(--sea-ink)]">
                    {col.role}
                  </span>
                </div>
              </div>
              <p className="px-4 py-2 text-xs leading-snug text-[var(--sea-ink-soft)]">
                {col.desc}
              </p>
            </button>

            {/* Doc links */}
            <ul className="flex-1 space-y-0.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => navigate({ to: link.href as any })}
                    className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-sm text-[var(--sea-ink-soft)] transition-colors hover:bg-[var(--chip-bg)] hover:text-[var(--sea-ink)]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* View all footer */}
            <button
              onClick={() => navigate({ to: col.viewAllHref as any })}
              className="mt-3 flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[var(--lagoon-deep)] transition-colors hover:text-[var(--sea-ink)]"
            >
              All {col.label} docs
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Community simple panel ─────────────────────────────────────────────────────

function SimplePanel({ items }: { items: SimpleItem[] }) {
  const navigate = useNavigate();

  return (
    <div className={`${panelBase} left-0 w-64 p-2`}>
      {items.map((item) => (
        <button
          key={item.href}
          onClick={() => navigate({ to: item.href as any })}
          className="group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--chip-bg)]"
        >
          <span className="mt-0.5 shrink-0 rounded-lg border border-[var(--line)] bg-[var(--chip-bg)] p-1.5 text-[var(--lagoon-deep)] transition-colors group-hover:bg-white/80 dark:group-hover:bg-white/10">
            {item.icon}
          </span>
          <span>
            <span className="block text-sm font-semibold text-[var(--sea-ink)]">
              {item.label}
            </span>
            <span className="mt-0.5 block text-xs text-[var(--sea-ink-soft)]">
              {item.desc}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}

// ── Header ────────────────────────────────────────────────────────────────────

export default function Header() {
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function openDropdown(id: string) {
    clearTimeout(closeTimer.current);
    setActiveMenu(id);
  }

  function scheduleClose() {
    closeTimer.current = setTimeout(() => setActiveMenu(null), 160);
  }

  function cancelClose() {
    clearTimeout(closeTimer.current);
  }

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const ALL_MOBILE_LINKS = [
    { to: "/courses", label: "Courses" },
    { to: "/tutorials", label: "Tutorials" },
    { to: "/docs", label: "Documentation" },
    { to: "/examples", label: "Code Examples" },
    { to: "/modules", label: "SAP Modules" },
    { to: "/reference", label: "Table & TCode Search" },
    { to: "/blog", label: "Blog" },
    { to: "/projects", label: "Projects" },
    { to: "/playground", label: "Playground" },
    { to: "/about", label: "About" },
    { to: "/sponsors", label: "Sponsors" },
  ] as const;

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--header-bg)] px-4 backdrop-blur-lg">
      <nav className="page-wrap flex items-center gap-x-2 py-3 sm:py-4">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex flex-shrink-0 items-center gap-2 rounded-full border border-[var(--chip-line)] bg-[var(--chip-bg)] px-3 py-1.5 text-sm font-semibold text-[var(--sea-ink)] no-underline shadow-[0_8px_24px_rgba(30,90,72,0.08)] transition hover:shadow-[0_8px_24px_rgba(30,90,72,0.14)] sm:px-4 sm:py-2"
        >
          <span className="h-2 w-2 rounded-full bg-[linear-gradient(90deg,#56c6be,#7ed3bf)]" />
          bplean
        </Link>

        {/* Desktop mega menu */}
        <div className="ml-3 hidden items-center gap-x-1 text-sm font-semibold sm:flex">
          {NAV_GROUPS.map((group) => (
            <div
              key={group.id}
              className="relative"
              onMouseEnter={() => openDropdown(group.id)}
              onMouseLeave={scheduleClose}
            >
              <button
                className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                  activeMenu === group.id
                    ? "bg-[var(--chip-bg)] text-[var(--sea-ink)]"
                    : "text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
                }`}
              >
                {group.label}
                <ChevronDown
                  className={`h-3.5 w-3.5 opacity-50 transition-transform duration-200 ${
                    activeMenu === group.id ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeMenu === group.id && (
                <div onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
                  {group.kind === "learn" && <LearnPanel tiles={group.tiles} />}
                  {group.kind === "user-types" && (
                    <UserTypesPanel userTypes={group.userTypes} />
                  )}
                  {group.kind === "simple" && <SimplePanel items={group.items} />}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Global search */}
        <GlobalSearch />

        {/* Right side (auth + mobile hamburger) */}
        <UserAccount menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

        {/* Mobile menu */}
        {menuOpen && (
          <div className="absolute inset-x-0 top-full border-b border-[var(--line)] bg-[var(--header-bg)] px-4 pb-3 pt-2 backdrop-blur-lg sm:hidden">
            <div className="page-wrap flex flex-col gap-1 text-sm font-semibold">
              {ALL_MOBILE_LINKS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="nav-link py-1.5"
                  activeProps={{ className: "nav-link is-active py-1.5" }}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}
              {session ? (
                <>
                  <div className="my-1 h-px bg-[var(--line)]" />
                  <Link
                    to="/dashboard"
                    className="nav-link py-1.5"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile Settings
                  </Link>
                  <button
                    className="nav-link py-1.5 text-left"
                    onClick={() => {
                      setMenuOpen(false);
                      authClient.signOut().then(() => navigate({ to: "/" }));
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <div className="my-1 h-px bg-[var(--line)]" />
                  <Link
                    to="/signin"
                    className="nav-link py-1.5"
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    className="nav-link py-1.5"
                    onClick={() => setMenuOpen(false)}
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

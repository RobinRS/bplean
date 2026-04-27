import { Link, useNavigate } from "@tanstack/react-router";
import { DropdownMenu } from "radix-ui";
import { ChevronDown, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { authClient } from "#/lib/auth-client";
import { Button } from "#/components/ui/button";

const dropdownItem =
  "flex w-full cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[var(--sea-ink-soft)] outline-none transition-colors hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] data-[highlighted]:bg-[var(--link-bg-hover)] data-[highlighted]:text-[var(--sea-ink)]";

export default function UserAccount({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();

  async function handleSignOut() {
    await authClient.signOut();
    navigate({ to: "/" });
  }

  return (
    
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {session ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="hidden items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] sm:flex">
                  {session.user.name}
                  <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-[60] min-w-[200px] rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] py-1.5 shadow-[0_8px_32px_rgba(23,58,64,0.14)] backdrop-blur-lg animate-in fade-in-0 zoom-in-95"
                >
                  {/* User info header */}
                  <div className="px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[var(--sea-ink)]">
                      {session.user.name}
                    </p>
                    <p className="truncate text-xs text-[var(--sea-ink-soft)]">
                      {session.user.email}
                    </p>
                  </div>

                  <DropdownMenu.Separator className="mx-2 my-1 h-px bg-[var(--line)]" />

                  {session.user.role === "admin" && (
                    <DropdownMenu.Item
                      onSelect={() => navigate({ to: "/author" })}
                      className={dropdownItem}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Administrator
                    </DropdownMenu.Item>
                  )}

                  <DropdownMenu.Item
                    onSelect={() => navigate({ to: "/dashboard" })}
                    className={dropdownItem}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Profile Settings
                  </DropdownMenu.Item>

                  <DropdownMenu.Separator className="mx-2 my-1 h-px bg-[var(--line)]" />

                  <DropdownMenu.Item
                    onSelect={handleSignOut}
                    className={dropdownItem}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/signin"
                className="hidden rounded-xl px-3 py-1.5 text-sm font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] sm:block"
              >
                Sign in
              </Link>
              <Button asChild size="sm" className="rounded-full text-xs">
                <Link to="/signup">Get started</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            className="rounded-xl p-2 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] sm:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        
  );
}

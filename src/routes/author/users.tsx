import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";
import { getSession } from "#/server/auth/session";
import { getAllUsers, updateUserRole } from "#/server/users";

export const Route = createFileRoute("/author/users")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
    return { session };
  },
  loader: async () => getAllUsers(),
  component: UserManagement,
});

type Role = "user" | "author" | "admin";

const roleBadge: Record<Role, string> = {
  user: "bg-[rgba(23,58,64,0.08)] text-[var(--sea-ink-soft)]",
  author: "bg-[rgba(47,106,74,0.12)] text-[var(--palm)]",
  admin: "bg-[rgba(139,92,246,0.12)] text-purple-600 dark:text-purple-400",
};

function UserManagement() {
  const users = Route.useLoaderData();
  const { session } = Route.useRouteContext();
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  async function handleRoleChange(userId: string, role: Role) {
    setPending(userId);
    try {
      await updateUserRole({ data: { userId, role } });
      await router.invalidate();
    } finally {
      setPending(null);
    }
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8">
        <p className="island-kicker mb-1">Administrator</p>
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">
          User management
        </h1>
        <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
          {users.length} {users.length === 1 ? "user" : "users"} total
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {users.map((user) => {
          const isSelf = user.id === session.user.id;
          const isPending = pending === user.id;

          return (
            <div
              key={user.id}
              className="island-shell flex flex-col gap-3 rounded-2xl px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                    {user.name}
                  </span>
                  {isSelf && (
                    <span className="shrink-0 rounded-full bg-[rgba(23,58,64,0.08)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                      You
                    </span>
                  )}
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBadge[user.role as Role]}`}
                  >
                    {user.role}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">
                  {user.email}
                </p>
                <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">
                  Joined {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>

              {!isSelf && (
                <div className="flex shrink-0 items-center gap-2">
                  {(["user", "author", "admin"] as Role[]).map((role) => (
                    <button
                      key={role}
                      disabled={isPending || user.role === role}
                      onClick={() => handleRoleChange(user.id, role)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        user.role === role
                          ? "border-transparent bg-[var(--brand-btn)] text-white opacity-60 cursor-default"
                          : "border-[var(--line)] text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)] disabled:opacity-40"
                      }`}
                    >
                      {isPending && user.role !== role ? (
                        <span className="opacity-60">{role}</span>
                      ) : (
                        role
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}

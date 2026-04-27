import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { getSession } from "#/server/auth/session";
import { getAuthorProjects } from "#/server/projects";

export const Route = createFileRoute("/author/projects/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
    return { session };
  },
  loader: async () => {
    const projects = await getAuthorProjects();
    return { projects };
  },
  component: AuthorProjectsPage,
});

function AuthorProjectsPage() {
  const { projects } = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="island-kicker mb-1">Author dashboard</p>
          <h1 className="text-3xl font-bold text-[var(--sea-ink)]">
            My projects
          </h1>
        </div>
        <Link
          to="/author/projects/new"
          className="rounded-full bg-[var(--brand-btn)] px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5"
        >
          + New project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="mb-4 text-[var(--sea-ink-soft)]">No projects yet.</p>
          <Link
            to="/author/projects/new"
            className="rounded-full bg-[var(--brand-btn)] px-6 py-2.5 text-sm font-semibold text-white no-underline"
          >
            Create your first project
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="island-shell flex items-center gap-4 rounded-2xl px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                    {project.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      project.published
                        ? "bg-[rgba(47,106,74,0.12)] text-[var(--palm)]"
                        : "bg-[rgba(23,58,64,0.08)] text-[var(--sea-ink-soft)]"
                    }`}
                  >
                    {project.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">
                  {project.pricingCents === 0
                    ? "Free"
                    : `€${(project.pricingCents / 100).toFixed(2)} / month`}
                </p>
              </div>
              <Link
                to="/author/projects/$id/edit"
                params={{ id: project.id }}
                className="shrink-0 rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Edit
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

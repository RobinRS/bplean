import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { getSession } from "#/server/auth/session";
import { getAuthorCourses } from "#/server/courses/author";
import { getAuthorProjects } from "#/server/projects";

export const Route = createFileRoute("/author/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
    return { session };
  },
  loader: async () => {
    const [courses, projects] = await Promise.all([
      getAuthorCourses(),
      getAuthorProjects(),
    ]);
    return { courses, projects };
  },
  component: AuthorDashboard,
});

function AuthorDashboard() {
  const { courses, projects } = Route.useLoaderData();
  const { session } = Route.useRouteContext();

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="island-kicker mb-1">Author dashboard</p>
          <h1 className="text-3xl font-bold text-[var(--sea-ink)]">
            My content
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/author/tutorials"
            className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
          >
            Tutorials
          </Link>
          <Link
            to="/author/blog"
            className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
          >
            Blog
          </Link>
          {session.user.role === "admin" && (
            <>
              <Link
                to="/author/modules"
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Modules
              </Link>
              <Link
                to="/author/tcodes"
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                TCodes
              </Link>
              <Link
                to="/author/sap-tables"
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                SAP Tables
              </Link>
              <Link
                to="/author/processes"
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Processes
              </Link>
              <Link
                to="/author/sponsors"
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Sponsors
              </Link>
              <Link
                to="/author/users"
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Users
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Courses section */}
      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--sea-ink)]">
            Courses
          </h2>
          <Link
            to="/author/courses/new"
            className="rounded-full bg-[var(--brand-btn)] px-4 py-2 text-xs font-semibold text-white no-underline shadow-sm transition hover:-translate-y-0.5"
          >
            + New course
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="island-shell rounded-2xl px-8 py-10 text-center">
            <p className="mb-4 text-[var(--sea-ink-soft)]">No courses yet.</p>
            <Link
              to="/author/courses/new"
              className="rounded-full bg-[var(--brand-btn)] px-6 py-2.5 text-sm font-semibold text-white no-underline"
            >
              Create your first course
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="island-shell flex items-center gap-4 rounded-2xl px-5 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                      {course.title}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        course.published
                          ? "bg-[rgba(47,106,74,0.12)] text-[var(--palm)]"
                          : "bg-[rgba(23,58,64,0.08)] text-[var(--sea-ink-soft)]"
                      }`}
                    >
                      {course.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs capitalize text-[var(--sea-ink-soft)]">
                    {course.level}
                  </p>
                </div>
                <Link
                  to="/author/courses/$id/edit"
                  params={{ id: course.id }}
                  className="shrink-0 rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Projects section */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--sea-ink)]">
            Projects
          </h2>
          <Link
            to="/author/projects/new"
            className="rounded-full bg-[var(--brand-btn)] px-4 py-2 text-xs font-semibold text-white no-underline shadow-sm transition hover:-translate-y-0.5"
          >
            + New project
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="island-shell rounded-2xl px-8 py-10 text-center">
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
      </section>
    </main>
  );
}

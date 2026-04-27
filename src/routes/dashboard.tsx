import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { getSession } from "#/server/auth/session";
import { getEnrolledCourses } from "#/server/courses";
import CourseCard from "#/components/CourseCard";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    return { session };
  },
  loader: async () => {
    const enrolled = await getEnrolledCourses();
    return { enrolled };
  },
  component: DashboardPage,
});

function DashboardPage() {
  const { session } = Route.useRouteContext();
  const { enrolled } = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8">
        <p className="island-kicker mb-1">Your learning hub</p>
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">
          Welcome back, {session.user.name.split(" ")[0]}
        </h1>
      </div>

      {/* Enrolled courses */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--sea-ink)]">
            My Courses
          </h2>
          <Link
            to="/courses"
            className="text-sm font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
          >
            Browse all →
          </Link>
        </div>

        {enrolled.length === 0 ? (
          <div className="island-shell rounded-2xl px-8 py-12 text-center">
            <p className="mb-4 text-[var(--sea-ink-soft)]">
              No courses yet. Start learning today!
            </p>
            <Link
              to="/courses"
              className="rounded-full bg-[var(--brand-btn)] px-6 py-2.5 text-sm font-semibold text-white no-underline shadow-md transition hover:-translate-y-0.5"
            >
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrolled.map(({ slug, title, excerpt, level, authorName }, i) => (
              <CourseCard
                key={slug}
                slug={slug}
                title={title}
                excerpt={excerpt}
                level={level}
                authorName={authorName}
                animationDelay={i * 60}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { getCourse, getEnrollment, getUserProgress, enrollInCourse } from "#/server/courses";
import { getSession } from "#/server/auth/session";
import ProgressBar from "#/components/ProgressBar";
import MdxRenderer from "#/components/MdxRenderer";

export const Route = createFileRoute("/courses/$slug/")({
  loader: async ({ params }) => {
    const [course, session] = await Promise.all([
      getCourse({ data: params.slug }),
      getSession(),
    ]);
    if (!course) throw notFound();


    const [enrolled, completedIds] = await Promise.all([
      session ? getEnrollment({ data: course.id }) : Promise.resolve(false),
      session ? getUserProgress({ data: course.id }) : Promise.resolve([]),
    ]);

    return { course, session, enrolled, completedIds };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { course } = loaderData;
    const desc = course.excerpt ?? course.description ?? `Learn ${course.title} on bplean. Free, structured ABAP course — no SAP system required.`;
    return {
      meta: [
        { title: `${course.title} | bplean` },
        { name: 'description', content: desc },
        { property: 'og:title', content: course.title },
        { property: 'og:description', content: desc },
        { property: 'og:url', content: `https://bplean.com/courses/${course.slug}` },
        { property: 'og:type', content: 'article' },
      ],
      links: [{ rel: 'canonical', href: `https://bplean.com/courses/${course.slug}` }],
    };
  },
  component: CourseOverviewPage,
});

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

const LEVEL_COLOR: Record<string, string> = {
  beginner: "bg-[rgba(47,106,74,0.12)] text-[var(--palm)]",
  intermediate: "bg-[rgba(50,143,151,0.12)] text-[var(--lagoon-deep)]",
  advanced: "bg-[rgba(23,58,64,0.12)] text-[var(--sea-ink)]",
};

const TYPE_ICON: Record<string, string> = {
  text: "📄",
  video: "🎬",
  interactive: "⚡",
};

function CourseOverviewPage() {
  const { course, session, enrolled: initialEnrolled, completedIds } =
    Route.useLoaderData();
  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [enrolling, setEnrolling] = useState(false);
  const [openPreviews, setOpenPreviews] = useState<Set<string>>(new Set());

  function togglePreview(id: string) {
    setOpenPreviews((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function handleEnroll() {
    setEnrolling(true);
    await enrollInCourse({ data: course.id });
    setEnrolled(true);
    setEnrolling(false);
  }

  const lessons = course.lessons;
  const completed = completedIds.length;
  const firstIncomplete = lessons.find((l) => !completedIds.includes(l.id));
  const continueLesson = firstIncomplete ?? lessons[0];
  const levelColor = LEVEL_COLOR[course.level] ?? LEVEL_COLOR.beginner;

  return (
    <main className="page-wrap px-4 pb-20 pt-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-[var(--sea-ink-soft)]">
        <Link to="/courses" className="no-underline hover:underline">Courses</Link>
        <span>/</span>
        <span className="text-[var(--sea-ink)]">{course.title}</span>
      </nav>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        {/* Main column */}
        <div className="min-w-0 flex-1">
          {/* Hero card */}
          <section className="island-shell mb-6 overflow-hidden rounded-3xl">
            {/* Gradient bar */}
            <div className="h-2 w-full bg-gradient-to-r from-[var(--lagoon)] to-[var(--palm)]" />

            <div className="px-6 py-8 sm:px-10">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${levelColor}`}>
                  {LEVEL_LABEL[course.level] ?? course.level}
                </span>
                {course.authorName && (
                  <span className="text-xs text-[var(--sea-ink-soft)]">
                    by {course.authorName}
                  </span>
                )}
              </div>

              <h1 className="display-title mb-3 text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl">
                {course.title}
              </h1>

              {course.description && (
                <p className="mb-0 text-sm leading-relaxed text-[var(--sea-ink-soft)] sm:text-base">
                  {course.description}
                </p>
              )}
            </div>

            {/* Stats bar */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--line)] px-6 py-4 sm:px-10">
              <Stat icon="📚" label={`${lessons.length} chapter${lessons.length !== 1 ? "s" : ""}`} />
              <Stat icon="🎯" label={LEVEL_LABEL[course.level] ?? course.level} />
              {enrolled && (
                <Stat icon="✅" label={`${completed} / ${lessons.length} done`} />
              )}
            </div>
          </section>

          {/* Chapter list */}
          <section>
            <h2 className="mb-3 text-base font-bold text-[var(--sea-ink)] sm:text-lg">
              Course content
            </h2>

            {lessons.length === 0 ? (
              <div className="island-shell rounded-2xl px-8 py-12 text-center text-sm text-[var(--sea-ink-soft)]">
                Chapters coming soon.
              </div>
            ) : (
              <ol className="flex flex-col gap-2">
                {lessons.map((lesson, i) => {
                  const done = completedIds.includes(lesson.id);
                  const isCurrent = enrolled && continueLesson?.id === lesson.id && !done;
                  const isOpen = openPreviews.has(lesson.id);
                  const hasPreview = !!lesson.excerpt;

                  return (
                    <li key={lesson.id}>
                      <div
                        className={`island-shell overflow-hidden rounded-2xl transition
                          ${isCurrent ? "ring-2 ring-[var(--lagoon)] ring-offset-2" : ""}`}
                      >
                        {/* Row header */}
                        <div className="flex items-center gap-4 px-5 py-4">
                          {/* Number / check */}
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold
                              ${done
                                ? "bg-[rgba(47,106,74,0.14)] text-[var(--palm)]"
                                : "bg-[var(--line)] text-[var(--sea-ink-soft)]"
                              }`}
                          >
                            {done ? "✓" : i + 1}
                          </div>

                          {/* Type icon */}
                          <span className="shrink-0 text-lg leading-none">
                            {TYPE_ICON[lesson.type] ?? "📄"}
                          </span>

                          {/* Title + toggle */}
                          <button
                            className={`flex flex-1 items-center gap-2 text-left
                              ${hasPreview ? "cursor-pointer" : "cursor-default"}`}
                            onClick={() => hasPreview && togglePreview(lesson.id)}
                            disabled={!hasPreview}
                            aria-expanded={isOpen}
                          >
                            <span className="flex-1 text-sm font-medium leading-snug text-[var(--sea-ink)]">
                              {lesson.title}
                            </span>
                            {hasPreview && (
                              <span
                                className={`shrink-0 text-xs text-[var(--sea-ink-soft)] opacity-50 transition-transform duration-200
                                  ${isOpen ? "rotate-180" : ""}`}
                              >
                                ▾
                              </span>
                            )}
                          </button>

                          {/* CTA */}
                          {enrolled ? (
                            <Link
                              to="/courses/$slug/lessons/$lessonSlug"
                              params={{ slug: course.slug, lessonSlug: lesson.slug }}
                              className={`shrink-0 rounded-xl px-4 py-1.5 text-xs font-semibold no-underline transition
                                ${done
                                  ? "border border-[var(--line)] text-[var(--sea-ink-soft)] hover:border-[rgba(23,58,64,0.3)] hover:brightness-[0.92] hover:text-[var(--sea-ink)] dark:hover:brightness-[1.1]"
                                  : isCurrent
                                    ? "bg-[var(--brand-btn)] text-white shadow-sm hover:-translate-y-0.5 hover:brightness-[0.88] dark:hover:brightness-[1.12]"
                                    : "border border-[var(--brand-btn)] text-[var(--brand-btn)] hover:bg-[var(--brand-btn)] hover:text-white"
                                }`}
                            >
                              {done ? "Review" : isCurrent ? "Continue" : "Start"}
                            </Link>
                          ) : (
                            <span className="shrink-0 text-xs text-[var(--sea-ink-soft)] opacity-50">
                              Enroll to unlock
                            </span>
                          )}
                        </div>

                        {/* Expandable preview */}
                        {hasPreview && (
                          <ChapterPreview text={lesson.excerpt!} open={isOpen} />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        {/* Sidebar CTA */}
        <div className="lg:sticky lg:top-24 lg:w-72 lg:shrink-0">
          <div className="island-shell rounded-3xl p-6">
            {enrolled && lessons.length > 0 ? (
              <>
                <div className="mb-4">
                  <div className="mb-1 flex items-center justify-between text-xs text-[var(--sea-ink-soft)]">
                    <span>Your progress</span>
                    <span className="font-semibold">{completed}/{lessons.length}</span>
                  </div>
                  <ProgressBar completed={completed} total={lessons.length} size="sm" />
                </div>
                <Link
                  to="/courses/$slug/lessons/$lessonSlug"
                  params={{
                    slug: course.slug,
                    lessonSlug: continueLesson?.slug ?? lessons[0].slug,
                  }}
                  className="block w-full rounded-2xl bg-[var(--brand-btn)] px-6 py-3 text-center text-sm font-bold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] dark:hover:brightness-[1.12]"
                >
                  {completed > 0 ? "Continue learning →" : "Start course →"}
                </Link>
                {completed > 0 && (
                  <p className="mt-3 text-center text-xs text-[var(--sea-ink-soft)]">
                    {lessons.length - completed} chapter{lessons.length - completed !== 1 ? "s" : ""} remaining
                  </p>
                )}
              </>
            ) : !session ? (
              <>
                <p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
                  Create a free account to start this course and track your progress.
                </p>
                <Link
                  to="/signup"
                  className="block w-full rounded-2xl bg-[var(--brand-btn)] px-6 py-3 text-center text-sm font-bold text-white no-underline shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] dark:hover:brightness-[1.12]"
                >
                  Sign up — it's free
                </Link>
                <Link
                  to="/signin"
                  className="mt-2 block w-full rounded-2xl border border-[var(--line)] bg-[var(--chip-bg)] px-6 py-2.5 text-center text-sm font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:border-[rgba(23,58,64,0.3)] hover:brightness-[0.92] hover:text-[var(--sea-ink)] dark:hover:brightness-[1.1]"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                <p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
                  Enroll to start learning and track your progress through the chapters.
                </p>
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full rounded-2xl bg-[var(--brand-btn)] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-[0.88] disabled:opacity-60 dark:hover:brightness-[1.12]"
                >
                  {enrolling ? "Enrolling…" : "Enroll for free"}
                </button>
              </>
            )}

            {/* Meta info */}
            <ul className="mt-5 flex flex-col gap-2 border-t border-[var(--line)] pt-5 text-xs text-[var(--sea-ink-soft)]">
              <li className="flex items-center gap-2">
                <span>📚</span>
                <span>{lessons.length} chapter{lessons.length !== 1 ? "s" : ""}</span>
              </li>
              <li className="flex items-center gap-2">
                <span>🎯</span>
                <span>{LEVEL_LABEL[course.level]} level</span>
              </li>
              <li className="flex items-center gap-2">
                <span>🌐</span>
                <span>5 sections per chapter</span>
              </li>
              <li className="flex items-center gap-2">
                <span>⚡</span>
                <span>Interactive ABAP playground</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}

function Stat({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-[var(--sea-ink-soft)]">
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function ChapterPreview({ text, open }: { text: string; open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => {
      if (ref.current) setHeight(ref.current.scrollHeight);
    });
    ro.observe(ref.current);
    setHeight(ref.current.scrollHeight);
    return () => ro.disconnect();
  }, [text]);

  return (
    <div
      style={{ maxHeight: open ? height : 0 }}
      className="overflow-hidden transition-[max-height] duration-300 ease-in-out"
    >
      <div ref={ref} className="border-t border-[var(--line)] px-5 pb-5 pt-4">
        <MdxRenderer content={text} />
      </div>
    </div>
  );
}

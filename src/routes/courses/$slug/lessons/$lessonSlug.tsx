import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState, useRef, useEffect, Suspense, lazy } from "react";
import { getLesson, getUserProgress, markLessonComplete } from "#/server/courses";
import { getSession } from "#/server/auth/session";
import ChapterTabs from "#/components/ChapterTabs";
import ProgressBar from "#/components/ProgressBar";
import UserAccount from "#/components/UserAccount";
import ExamViewer from "#/components/ExamViewer";
import MdxRenderer from "#/components/MdxRenderer";

const PlaygroundEditor = lazy(() => import("#/components/PlaygroundEditor"));

export const Route = createFileRoute(
  "/courses/$slug/lessons/$lessonSlug"
)({
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { course, lesson } = loaderData as any;
    return {
      meta: [
        { title: `${lesson.title} — ${course.title} | bplean` },
        { name: 'robots', content: 'noindex' },
      ],
    };
  },
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    return { session };
  },
  loader: async ({ params }) => {
    const [data, session] = await Promise.all([
      getLesson({ data: { courseSlug: params.slug, lessonSlug: params.lessonSlug } }),
      getSession(),
    ]);
    if (!data) throw notFound();

    const completedIds = session
      ? await getUserProgress({ data: data.course.id })
      : [];

    return { ...data, completedIds };
  },
  component: ChapterReaderPage,
});

function ChapterReaderPage() {
  const { course, lesson, allLessons, completedIds: initial } =
    Route.useLoaderData();
  const { slug, lessonSlug } = Route.useParams();

  const [completedIds, setCompletedIds] = useState(initial);
  const [marking, setMarking] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [topBarHidden, setTopBarHidden] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    let lastY = 0;
    const onScroll = () => {
      const y = el.scrollTop;
      const room = el.scrollHeight - el.clientHeight - y;
      if (y > lastY && y > 80 && room > 64) setTopBarHidden(true);
      else if (y < lastY) setTopBarHidden(false);
      lastY = y;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const isDone = completedIds.includes(lesson.id);

  const currentIndex = allLessons.findIndex((l: any) => l.slug === lessonSlug);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const completed = completedIds.length;

  async function handleMarkComplete() {
    if (isDone) return;
    setMarking(true);
    await markLessonComplete({ data: lesson.id });
    setCompletedIds((ids: string[]) => [...ids, lesson.id]);
    setMarking(false);
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      {/* Top bar — collapses fully on scroll down */}
      <div
        className="z-30 flex-none overflow-hidden bg-[var(--header-bg)] backdrop-blur-sm"
        style={{
          maxHeight: topBarHidden ? 0 : 64,
          transition: "max-height 220ms ease",
        }}
      >
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-6">
          {/* Mobile: sidebar toggle */}
          <button
            className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] transition hover:border-[rgba(23,58,64,0.3)] hover:text-[var(--sea-ink)] lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open chapters"
          >
            <span className="text-base leading-none">☰</span>
            <span>Chapters</span>
          </button>

          {/* Breadcrumb */}
          <nav className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-xs text-[var(--sea-ink-soft)]">
            <Link to="/courses" className="hidden shrink-0 no-underline hover:underline sm:inline">
              Courses
            </Link>
            <span className="hidden sm:inline">/</span>
            <Link
              to="/courses/$slug"
              params={{ slug }}
              className="hidden shrink-0 no-underline hover:underline sm:inline"
            >
              {course.title}
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="truncate text-[var(--sea-ink)]">{lesson.title}</span>
          </nav>

          <UserAccount menuOpen={false} setMenuOpen={() => {}} />
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-[var(--line)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:block">
          <SidebarContent
            slug={slug}
            lessons={allLessons}
            currentSlug={lessonSlug}
            completedIds={completedIds}
            completed={completed}
            isDone={isDone}
            marking={marking}
            onMarkComplete={handleMarkComplete}
          />
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-[var(--foam)] shadow-2xl lg:hidden">
              <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
                <span className="text-sm font-bold text-[var(--sea-ink)]">Chapters</span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-1 text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
              <SidebarContent
                slug={slug}
                lessons={allLessons}
                currentSlug={lessonSlug}
                completedIds={completedIds}
                completed={completed}
                isDone={isDone}
                marking={marking}
                onMarkComplete={handleMarkComplete}
                onNavigate={() => setSidebarOpen(false)}
              />
            </aside>
          </>
        )}

        {/* Main content */}
        <main ref={mainRef} className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Chapter header */}
          <div className="border-b border-[var(--line)] px-4 py-5 sm:px-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)] opacity-60">
                  Chapter {currentIndex + 1} of {allLessons.length}
                </p>
                <h1 className="display-title text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                  {lesson.title}
                </h1>
              </div>

              {/* Progress pill */}
              <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                <span className="text-xs text-[var(--sea-ink-soft)]">
                  {completed}/{allLessons.length}
                </span>
                <ProgressBar completed={completed} total={allLessons.length} size="sm" />
              </div>
            </div>
          </div>

          {/* Tab content — switches on lesson type */}
          <div className="flex-1">
            {lesson.type === "video" ? (
              <VideoLesson lesson={lesson} />
            ) : lesson.type === "exam" ? (
              <ExamViewer
                examJson={lesson.examJson}
                lessonId={lesson.id}
                isDone={isDone}
                onComplete={() =>
                  setCompletedIds((ids: string[]) => [...ids, lesson.id])
                }
              />
            ) : lesson.type === "puzzle" ? (
              <PuzzleLesson lesson={lesson} />
            ) : (
              <ChapterTabs
                processMdx={lesson.processMdx}
                explanationMdx={lesson.explanationMdx}
                implementationMdx={lesson.implementationMdx}
                testingMdx={lesson.testingMdx}
                hintsMdx={lesson.hintsMdx}
                contentMdx={lesson.contentMdx}
                isInteractive={lesson.type === "interactive"}
                hasSeparateTesting={lesson.hasSeparateTesting ?? false}
              />
            )}
          </div>

          {/* Bottom navigation */}
          <div className="flex flex-col gap-3 border-t border-[var(--line)] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex gap-2">
              {prevLesson ? (
                <Link
                  to="/courses/$slug/lessons/$lessonSlug"
                  params={{ slug, lessonSlug: prevLesson.slug }}
                  className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:border-[rgba(23,58,64,0.3)] hover:text-[var(--sea-ink)]"
                >
                  ← Previous
                </Link>
              ) : (
                <Link
                  to="/courses/$slug"
                  params={{ slug }}
                  className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:border-[rgba(23,58,64,0.3)] hover:text-[var(--sea-ink)]"
                >
                  ← Course overview
                </Link>
              )}

              {nextLesson && (
                <Link
                  to="/courses/$slug/lessons/$lessonSlug"
                  params={{ slug, lessonSlug: nextLesson.slug }}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold no-underline transition
                    ${isDone
                      ? "bg-[var(--brand-btn)] text-white shadow-sm hover:-translate-y-0.5"
                      : "border border-[var(--line)] text-[var(--sea-ink-soft)] hover:border-[rgba(23,58,64,0.3)] hover:text-[var(--sea-ink)]"
                    }`}
                >
                  Next →
                </Link>
              )}
            </div>

            {!isDone && (
              <button
                onClick={handleMarkComplete}
                disabled={marking}
                className="rounded-xl bg-[var(--brand-btn)] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {marking ? "Saving…" : "Mark chapter complete"}
              </button>
            )}

            {isDone && !nextLesson && (
              <Link
                to="/courses/$slug"
                params={{ slug }}
                className="rounded-xl bg-[rgba(47,106,74,0.12)] px-5 py-2 text-sm font-semibold text-[var(--palm)] no-underline transition hover:bg-[rgba(47,106,74,0.18)]"
              >
                🎉 Course complete!
              </Link>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  slug,
  lessons,
  currentSlug,
  completedIds,
  completed,
  isDone,
  marking,
  onMarkComplete,
  onNavigate,
}: {
  slug: string;
  lessons: Array<{ id: string; slug: string; title: string; order: number; type: string; published: boolean }>;
  currentSlug: string;
  completedIds: string[];
  completed: number;
  isDone: boolean;
  marking: boolean;
  onMarkComplete: () => void;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col p-3">
      {/* Course link */}
      <Link
        to="/courses/$slug"
        params={{ slug }}
        className="mb-3 flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
      >
        ← Back to course
      </Link>

      {/* Progress */}
      <div className="mb-3 rounded-xl bg-[rgba(79,184,178,0.06)] px-3 py-2.5">
        <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--sea-ink-soft)]">
          <span className="font-semibold uppercase tracking-widest opacity-60">Progress</span>
          <span>{completed}/{lessons.length}</span>
        </div>
        <ProgressBar completed={completed} total={lessons.length} size="sm" />
      </div>

      {/* Chapter list */}
      <nav className="flex flex-col gap-0.5">
        {lessons.map((lesson, i) => {
          const isCurrent = lesson.slug === currentSlug;
          const lessonDone = completedIds.includes(lesson.id);

          const badge = (
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold
                ${isCurrent
                  ? "bg-[var(--brand-btn)] text-white"
                  : lessonDone
                  ? "bg-[rgba(47,106,74,0.14)] text-[var(--palm)]"
                  : "bg-[var(--line)] text-[var(--sea-ink-soft)]"
                }`}
            >
              {lessonDone ? "✓" : i + 1}
            </span>
          );

          if (isCurrent) {
            return (
              <div
                key={lesson.id}
                className="flex items-center gap-2.5 rounded-xl bg-[rgba(79,184,178,0.14)] px-3 py-2.5 text-xs font-semibold text-[var(--lagoon-deep)]"
              >
                {badge}
                <span className="flex-1 leading-snug">{lesson.title}</span>

                {/* Mark done check button */}
                {isDone ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[rgba(47,106,74,0.14)] text-[10px] font-bold text-[var(--palm)]">
                    ✓
                  </span>
                ) : (
                  <button
                    onClick={onMarkComplete}
                    disabled={marking}
                    title="Mark chapter as done"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[rgba(50,143,151,0.35)] text-[10px] text-[var(--lagoon-deep)] opacity-50 transition hover:opacity-100 hover:bg-[rgba(50,143,151,0.12)] disabled:opacity-20"
                  >
                    {marking ? "·" : "✓"}
                  </button>
                )}
              </div>
            );
          }

          return (
            <Link
              key={lesson.id}
              to="/courses/$slug/lessons/$lessonSlug"
              params={{ slug, lessonSlug: lesson.slug }}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs no-underline transition
                ${lessonDone
                  ? "text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
                  : "text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
                }`}
            >
              {badge}
              <span className="flex-1 leading-snug">{lesson.title}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// ── Type-specific lesson views ─────────────────────────────────────────────────

function getVideoEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      const id = u.searchParams.get("v") ?? u.pathname.split("/").pop() ?? "";
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").pop() ?? "";
      return `https://player.vimeo.com/video/${id}`;
    }
  } catch { /* ignore */ }
  return null;
}

function VideoLesson({ lesson }: { lesson: any }) {
  const embed = lesson.videoUrl ? getVideoEmbed(lesson.videoUrl) : null;
  return (
    <div className="flex flex-col gap-0">
      {embed ? (
        <div className="aspect-video w-full bg-black">
          <iframe
            src={embed}
            className="h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex items-center justify-center border-b border-[var(--line)] py-16 text-sm text-[var(--sea-ink-soft)]">
          No video URL configured.
        </div>
      )}
      {lesson.contentMdx && (
        <div className="px-4 py-8 sm:px-8">
          <MdxRenderer content={lesson.contentMdx} />
        </div>
      )}
    </div>
  );
}

function PuzzleLesson({ lesson }: { lesson: any }) {
  const [hintsRevealed, setHintsRevealed] = useState(false);

  return (
    <div className="flex flex-col gap-0">
      {lesson.contentMdx && (
        <div className="border-b border-[var(--line)] px-4 py-8 sm:px-8">
          <MdxRenderer content={lesson.contentMdx} />
        </div>
      )}

      <div className="border-b border-[var(--line)] px-4 py-3 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
          Your solution
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16 text-sm text-[var(--sea-ink-soft)]">
            Loading editor…
          </div>
        }
      >
        <PlaygroundEditor
          initialCode={lesson.puzzleStarterCode ?? undefined}
          embedded={false}
        />
      </Suspense>

      {lesson.hintsMdx && (
        <div className="border-t border-[var(--line)] px-4 py-6 sm:px-8">
          {hintsRevealed ? (
            <MdxRenderer content={lesson.hintsMdx} />
          ) : (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <span className="text-4xl">💡</span>
              <p className="max-w-xs text-sm text-[var(--sea-ink-soft)]">
                Try solving it first — hints are here when you need them.
              </p>
              <button
                type="button"
                onClick={() => setHintsRevealed(true)}
                className="rounded-xl border border-[var(--lagoon-deep)] px-5 py-2 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:bg-[rgba(50,143,151,0.08)]"
              >
                Show hints
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

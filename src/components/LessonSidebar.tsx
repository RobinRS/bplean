import { Link } from "@tanstack/react-router";
import ProgressBar from "./ProgressBar";

interface Lesson {
  id: string;
  slug: string;
  title: string;
  order: number;
  type: string;
  published: boolean;
}

interface Props {
  courseSlug: string;
  lessons: Lesson[];
  currentLessonSlug: string;
  completedLessonIds: string[];
}

const TYPE_ICON: Record<string, string> = {
  text: "📄",
  video: "🎬",
  interactive: "⚡",
};

export default function LessonSidebar({
  courseSlug,
  lessons,
  currentLessonSlug,
  completedLessonIds,
}: Props) {
  const completed = lessons.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;

  return (
    <aside className="island-shell flex flex-col rounded-2xl p-4">
      <div className="mb-4 px-1">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)] opacity-60">
          Progress
        </p>
        <ProgressBar completed={completed} total={lessons.length} size="sm" />
        <p className="mt-1 text-xs text-[var(--sea-ink-soft)]">
          {completed} / {lessons.length} lessons
        </p>
      </div>

      <div className="border-t border-[var(--line)] pt-3">
        <nav className="flex flex-col gap-0.5">
          {lessons.map((lesson) => {
            const isCurrent = lesson.slug === currentLessonSlug;
            const isDone = completedLessonIds.includes(lesson.id);

            return (
              <Link
                key={lesson.id}
                to="/courses/$slug/lessons/$lessonSlug"
                params={{ slug: courseSlug, lessonSlug: lesson.slug }}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm no-underline transition
                  ${isCurrent
                    ? "bg-[rgba(79,184,178,0.14)] font-semibold text-[var(--lagoon-deep)]"
                    : "text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
                  }`}
              >
                <span className="shrink-0 text-base leading-none">
                  {isDone ? "✅" : TYPE_ICON[lesson.type] ?? "📄"}
                </span>
                <span className="leading-tight">{lesson.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-4 border-t border-[var(--line)] pt-3">
        <Link
          to="/courses/$slug"
          params={{ slug: courseSlug }}
          className="flex items-center gap-1.5 text-xs text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← Back to course
        </Link>
      </div>
    </aside>
  );
}

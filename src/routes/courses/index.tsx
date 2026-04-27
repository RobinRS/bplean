import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { getCourses } from "#/server/courses";
import CourseCard from "#/components/CourseCard";

export const Route = createFileRoute("/courses/")({
  loader: async () => {
    const courses = await getCourses();
    return { courses };
  },
  head: () => ({
    meta: [
      { title: 'Free ABAP Courses — Learn SAP ABAP Online | bplean' },
      { name: 'description', content: 'Browse free, structured ABAP courses from beginner to advanced. Learn data types, OOP, HANA SQL, and more — no SAP system required.' },
      { property: 'og:title', content: 'Free ABAP Courses — bplean' },
      { property: 'og:description', content: 'Structured, step-by-step ABAP courses from beginner to advanced. Free and open-source.' },
      { property: 'og:url', content: 'https://bplean.com/courses' },
    ],
    links: [{ rel: 'canonical', href: 'https://bplean.com/courses' }],
  }),
  component: CoursesPage,
});

const LEVELS = ["all", "beginner", "intermediate", "advanced"] as const;
type Level = (typeof LEVELS)[number];

const LEVEL_LABEL: Record<Level, string> = {
  all: "All levels",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function CoursesPage() {
  const { courses } = Route.useLoaderData();
  const [level, setLevel] = useState<Level>("all");

  const filtered =
    level === "all" ? courses : courses.filter((c) => c.level === level);

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      {/* Header */}
      <div className="mb-8">
        <p className="island-kicker mb-1">Start here</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          ABAP Courses
        </h1>
        <p className="mt-2 text-[var(--sea-ink-soft)]">
          Structured, step-by-step courses from beginner to advanced.
        </p>
      </div>

      {/* Level filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition
              ${level === l
                ? "bg-[var(--brand-btn)] text-white shadow-sm hover:brightness-[0.88] dark:hover:brightness-[1.12]"
                : "border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)] hover:border-[rgba(23,58,64,0.3)] hover:brightness-[0.92] hover:text-[var(--sea-ink)] dark:hover:brightness-[1.1]"
              }`}
          >
            {LEVEL_LABEL[l]}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="text-[var(--sea-ink-soft)]">
            No courses available yet — check back soon!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course, i) => (
            <CourseCard
              key={course.id}
              slug={course.slug}
              title={course.title}
              excerpt={course.excerpt}
              level={course.level}
              authorName={course.authorName}
              animationDelay={i * 60}
            />
          ))}
        </div>
      )}
    </main>
  );
}

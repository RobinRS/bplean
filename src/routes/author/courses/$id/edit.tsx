import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import {
  getAuthorCourseFull,
  updateCourse,
  createLesson,
} from "#/server/courses/author";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/author/courses/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const course = await getAuthorCourseFull({ data: params.id });
    if (!course) throw notFound();
    return { course };
  },
  component: EditCoursePage,
});

function EditCoursePage() {
  const { course: initial } = Route.useLoaderData();
  const { id } = Route.useParams();

  const [course, setCourse] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const [newLesson, setNewLesson] = useState({
    title: "",
    slug: "",
    type: "text" as const,
  });
  const [addingLesson, setAddingLesson] = useState(false);

  function autoSlug(title: string) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleSaveCourse(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateCourse({
        data: {
          id,
          title: course.title,
          slug: course.slug,
          excerpt: course.excerpt ?? undefined,
          description: course.description ?? undefined,
          level: course.level,
          published: course.published,
        },
      });
      setSaveMsg("Saved.");
    } catch {
      setSaveMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    setAddingLesson(true);
    try {
      const slug = newLesson.slug || autoSlug(newLesson.title);
      await createLesson({
        data: {
          courseId: id,
          title: newLesson.title,
          slug,
          type: newLesson.type,
          order: course.lessons.length,
        },
      });
      // Reload lessons by re-fetching (simple page reload for now)
      window.location.reload();
    } catch (err: any) {
      alert(err.message ?? "Failed to add lesson.");
      setAddingLesson(false);
    }
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3">
        <Link
          to="/author"
          className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← Author dashboard
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="text-sm font-semibold text-[var(--sea-ink)]">
          Edit course
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Course metadata */}
        <section className="island-shell rounded-2xl p-6">
          <h2 className="mb-5 text-lg font-bold text-[var(--sea-ink)]">
            Course details
          </h2>
          <form onSubmit={handleSaveCourse} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                required
                value={course.title}
                onChange={(e) =>
                  setCourse((c) => ({ ...c, title: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                required
                value={course.slug}
                onChange={(e) =>
                  setCourse((c) => ({ ...c, slug: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="level">Level</Label>
              <select
                id="level"
                value={course.level}
                onChange={(e) =>
                  setCourse((c) => ({
                    ...c,
                    level: e.target.value as typeof c.level,
                  }))
                }
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)]"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="excerpt">Excerpt</Label>
              <Input
                id="excerpt"
                value={course.excerpt ?? ""}
                onChange={(e) =>
                  setCourse((c) => ({ ...c, excerpt: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={course.description ?? ""}
                onChange={(e) =>
                  setCourse((c) => ({ ...c, description: e.target.value }))
                }
                rows={4}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="published"
                checked={course.published}
                onChange={(e) =>
                  setCourse((c) => ({ ...c, published: e.target.checked }))
                }
                className="h-4 w-4 rounded"
              />
              <Label htmlFor="published">Published</Label>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
              {saveMsg && (
                <span className="text-sm text-[var(--sea-ink-soft)]">
                  {saveMsg}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Lessons */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-[var(--sea-ink)]">
            Lessons
          </h2>

          <div className="mb-4 flex flex-col gap-2">
            {course.lessons.length === 0 && (
              <p className="text-sm text-[var(--sea-ink-soft)]">
                No lessons yet.
              </p>
            )}
            {course.lessons.map((lesson, i) => (
              <div
                key={lesson.id}
                className="island-shell flex items-center gap-3 rounded-xl px-4 py-3"
              >
                <span className="w-5 text-xs text-[var(--sea-ink-soft)] opacity-60">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm text-[var(--sea-ink)]">
                  {lesson.title}
                </span>
                <span className="text-[10px] uppercase tracking-wide text-[var(--sea-ink-soft)] opacity-60">
                  {lesson.type}
                </span>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide
                    ${lesson.published ? "text-[var(--palm)]" : "text-[var(--sea-ink-soft)] opacity-60"}`}
                >
                  {lesson.published ? "Live" : "Draft"}
                </span>
                <Link
                  to="/author/courses/$id/lessons/$lessonId/edit"
                  params={{ id, lessonId: lesson.id }}
                  className="text-xs font-semibold text-[var(--lagoon-deep)] no-underline hover:underline"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>

          {/* Add lesson */}
          <div className="island-shell rounded-2xl p-5">
            <h3 className="mb-4 text-sm font-semibold text-[var(--sea-ink)]">
              Add lesson
            </h3>
            <form onSubmit={handleAddLesson} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="lessonTitle">Title</Label>
                <Input
                  id="lessonTitle"
                  required
                  value={newLesson.title}
                  onChange={(e) =>
                    setNewLesson((l) => ({ ...l, title: e.target.value }))
                  }
                  placeholder="Introduction to ABAP"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lessonSlug">Slug</Label>
                <Input
                  id="lessonSlug"
                  value={newLesson.slug}
                  onChange={(e) =>
                    setNewLesson((l) => ({ ...l, slug: e.target.value }))
                  }
                  placeholder={autoSlug(newLesson.title) || "intro-to-abap"}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lessonType">Type</Label>
                <select
                  id="lessonType"
                  value={newLesson.type}
                  onChange={(e) =>
                    setNewLesson((l) => ({
                      ...l,
                      type: e.target.value as typeof l.type,
                    }))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)]"
                >
                  <option value="text">📝 Text</option>
                  <option value="video">🎬 Video</option>
                  <option value="interactive">💻 Interactive</option>
                  <option value="exam">📋 Exam</option>
                  <option value="puzzle">🧩 Puzzle</option>
                </select>
              </div>
              <Button type="submit" size="sm" disabled={addingLesson}>
                {addingLesson ? "Adding…" : "Add lesson"}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

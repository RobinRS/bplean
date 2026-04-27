import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAuthorCourseFull, updateLesson } from "#/server/courses/author";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import MarkdownEditor from "#/components/MarkdownEditor";
import MdxRenderer from "#/components/MdxRenderer";
import ExamEditor from "#/components/ExamEditor";

export const Route = createFileRoute(
  "/author/courses/$id/lessons/$lessonId/edit"
)({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const course = await getAuthorCourseFull({ data: params.id });
    if (!course) throw notFound();
    const lesson = course.lessons.find((l) => l.id === params.lessonId);
    if (!lesson) throw notFound();
    return { course, lesson };
  },
  component: EditLessonPage,
});

// ── Types ──────────────────────────────────────────────────────────────────────

type LessonType = "text" | "video" | "interactive" | "exam" | "puzzle";

type LessonState = {
  id: string;
  title: string;
  slug: string;
  type: LessonType;
  order: number;
  published: boolean;
  contentMdx: string | null;
  processMdx: string | null;
  explanationMdx: string | null;
  implementationMdx: string | null;
  testingMdx: string | null;
  hintsMdx: string | null;
  videoUrl: string | null;
  examJson: string | null;
  puzzleStarterCode: string | null;
};

// ── MDX tabs per type ─────────────────────────────────────────────────────────

const TEXT_TABS = [
  { key: "contentMdx", label: "Content" },
  { key: "processMdx", label: "Process" },
  { key: "explanationMdx", label: "Explanation" },
  { key: "implementationMdx", label: "Implementation" },
  { key: "testingMdx", label: "Testing" },
  { key: "hintsMdx", label: "Hints" },
] as const;

const VIDEO_TABS = [
  { key: "contentMdx", label: "Description / Transcript" },
  { key: "hintsMdx", label: "Notes" },
] as const;

const PUZZLE_TABS = [
  { key: "contentMdx", label: "Description" },
  { key: "hintsMdx", label: "Hints" },
] as const;

type MdxKey =
  | "contentMdx"
  | "processMdx"
  | "explanationMdx"
  | "implementationMdx"
  | "testingMdx"
  | "hintsMdx";

// ── Helpers ───────────────────────────────────────────────────────────────────

function getVideoEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      const id =
        u.searchParams.get("v") ?? u.pathname.split("/").pop() ?? "";
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").pop() ?? "";
      return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    /* ignore */
  }
  return null;
}

// ── Editor panels ─────────────────────────────────────────────────────────────

function MdxTabEditor({
  lesson,
  tabs,
  onChange,
}: {
  lesson: LessonState;
  tabs: readonly { key: MdxKey; label: string }[];
  onChange: (key: MdxKey, value: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<MdxKey>(tabs[0].key);
  const [preview, setPreview] = useState(false);
  const content = lesson[activeTab] ?? "";

  return (
    <div className="island-shell flex flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center gap-0 border-b border-[var(--line)] overflow-x-auto">
        {tabs.map((tab) => {
          const hasContent = !!(lesson[tab.key] ?? "").trim();
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative shrink-0 px-4 py-2.5 text-xs font-semibold transition border-b-2 ${
                activeTab === tab.key
                  ? "border-[var(--lagoon)] text-[var(--sea-ink)]"
                  : "border-transparent text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              }`}
            >
              {tab.label}
              {hasContent && (
                <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[var(--lagoon)] align-middle" />
              )}
            </button>
          );
        })}
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="shrink-0 px-4 py-2.5 text-xs font-semibold text-[var(--sea-ink-soft)] border-b-2 border-transparent hover:text-[var(--sea-ink)] transition"
        >
          {preview ? "Edit" : "Preview"}
        </button>
      </div>

      {preview ? (
        <div className="min-h-[480px] px-8 py-8">
          {content.trim() ? (
            <MdxRenderer content={content} />
          ) : (
            <p className="text-sm text-[var(--sea-ink-soft)] opacity-40">
              Nothing written yet for this section.
            </p>
          )}
        </div>
      ) : (
        <MarkdownEditor
          key={activeTab}
          value={content}
          onChange={(v) => onChange(activeTab, v)}
        />
      )}
    </div>
  );
}

function VideoPanel({
  lesson,
  onChange,
  onMdx,
}: {
  lesson: LessonState;
  onChange: (key: keyof LessonState, value: string) => void;
  onMdx: (key: MdxKey, value: string) => void;
}) {
  const embed = lesson.videoUrl ? getVideoEmbed(lesson.videoUrl) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="island-shell rounded-2xl p-5 flex flex-col gap-3">
        <div className="space-y-1.5">
          <Label>Video URL</Label>
          <Input
            value={lesson.videoUrl ?? ""}
            onChange={(e) => onChange("videoUrl", e.target.value)}
            placeholder="https://www.youtube.com/watch?v=… or Vimeo URL"
          />
          <p className="text-xs text-[var(--sea-ink-soft)] opacity-60">
            YouTube and Vimeo URLs are embedded automatically.
          </p>
        </div>
        {embed && (
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
            <iframe
              src={embed}
              className="h-full w-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </div>
      <MdxTabEditor lesson={lesson} tabs={VIDEO_TABS} onChange={onMdx} />
    </div>
  );
}

function PuzzlePanel({
  lesson,
  onChange,
  onMdx,
}: {
  lesson: LessonState;
  onChange: (key: keyof LessonState, value: string) => void;
  onMdx: (key: MdxKey, value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <MdxTabEditor lesson={lesson} tabs={PUZZLE_TABS} onChange={onMdx} />
      <div className="island-shell flex flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            Starter code
          </span>
          <span className="text-[10px] text-[var(--sea-ink-soft)] opacity-50">
            ABAP
          </span>
        </div>
        <textarea
          value={lesson.puzzleStarterCode ?? ""}
          onChange={(e) => onChange("puzzleStarterCode", e.target.value)}
          rows={18}
          placeholder={`REPORT z_puzzle.\n\n* Student will complete this code…`}
          spellCheck={false}
          className="w-full bg-[var(--surface)] px-5 py-4 font-mono text-sm text-[var(--sea-ink)] focus:outline-none resize-none"
        />
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

function EditLessonPage() {
  const { course, lesson: initial } = Route.useLoaderData();
  const { id } = Route.useParams();

  const [lesson, setLesson] = useState<LessonState>(initial as LessonState);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  function setField<K extends keyof LessonState>(key: K, value: LessonState[K]) {
    setLesson((l) => ({ ...l, [key]: value }));
  }

  function setMdx(key: MdxKey, value: string) {
    setLesson((l) => ({ ...l, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateLesson({
        data: {
          id: lesson.id,
          title: lesson.title,
          slug: lesson.slug,
          type: lesson.type,
          order: lesson.order,
          published: lesson.published,
          contentMdx: lesson.contentMdx ?? undefined,
          processMdx: lesson.processMdx ?? undefined,
          explanationMdx: lesson.explanationMdx ?? undefined,
          implementationMdx: lesson.implementationMdx ?? undefined,
          testingMdx: lesson.testingMdx ?? undefined,
          hintsMdx: lesson.hintsMdx ?? undefined,
          videoUrl: lesson.videoUrl ?? undefined,
          examJson: lesson.examJson ?? undefined,
          puzzleStarterCode: lesson.puzzleStarterCode ?? undefined,
        },
      });
      setSaveMsg("Saved.");
    } catch {
      setSaveMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  const typeLabel: Record<LessonType, string> = {
    text: "📝 Text",
    video: "🎬 Video",
    interactive: "💻 Interactive",
    exam: "📋 Exam",
    puzzle: "🧩 Puzzle",
  };

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3 text-sm">
        <Link
          to="/author/courses/$id/edit"
          params={{ id }}
          className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← {course.title}
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">Edit lesson</span>
      </div>

      <form onSubmit={handleSave}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="flex-1 text-2xl font-bold text-[var(--sea-ink)]">
            {lesson.title || "Untitled lesson"}
          </h1>
          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)]">
              {typeLabel[lesson.type]}
            </span>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
            {saveMsg && (
              <span className="text-sm text-[var(--sea-ink-soft)]">
                {saveMsg}
              </span>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          {/* Type-specific editor */}
          <div>
            {lesson.type === "text" || lesson.type === "interactive" ? (
              <MdxTabEditor lesson={lesson} tabs={TEXT_TABS} onChange={setMdx} />
            ) : lesson.type === "video" ? (
              <VideoPanel
                lesson={lesson}
                onChange={(k, v) => setField(k as any, v)}
                onMdx={setMdx}
              />
            ) : lesson.type === "exam" ? (
              <div className="island-shell overflow-hidden rounded-2xl">
                <div className="border-b border-[var(--line)] px-4 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[var(--sea-ink-soft)]">
                    Exam questions
                  </span>
                </div>
                <ExamEditor
                  value={lesson.examJson ?? ""}
                  onChange={(json) => setField("examJson", json)}
                />
              </div>
            ) : lesson.type === "puzzle" ? (
              <PuzzlePanel
                lesson={lesson}
                onChange={(k, v) => setField(k as any, v)}
                onMdx={setMdx}
              />
            ) : null}
          </div>

          {/* Sidebar meta */}
          <aside className="island-shell h-fit rounded-2xl p-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="lessonTitle">Title</Label>
                <Input
                  id="lessonTitle"
                  required
                  value={lesson.title}
                  onChange={(e) => setField("title", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lessonSlug">Slug</Label>
                <Input
                  id="lessonSlug"
                  required
                  value={lesson.slug}
                  onChange={(e) => setField("slug", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lessonType">Type</Label>
                <select
                  id="lessonType"
                  value={lesson.type}
                  onChange={(e) => setField("type", e.target.value as LessonType)}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)]"
                >
                  <option value="text">📝 Text</option>
                  <option value="video">🎬 Video</option>
                  <option value="interactive">💻 Interactive</option>
                  <option value="exam">📋 Exam</option>
                  <option value="puzzle">🧩 Puzzle</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lessonOrder">Order</Label>
                <Input
                  id="lessonOrder"
                  type="number"
                  value={lesson.order}
                  onChange={(e) => setField("order", Number(e.target.value))}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="lessonPublished"
                  checked={lesson.published}
                  onChange={(e) => setField("published", e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <Label htmlFor="lessonPublished">Published</Label>
              </div>

              {(lesson.type === "text" || lesson.type === "interactive") && (
                <div className="pt-1 text-xs text-[var(--sea-ink-soft)] opacity-60 space-y-0.5 border-t border-[var(--line)]">
                  <p className="mb-1 font-semibold uppercase tracking-widest text-[10px]">
                    Sections
                  </p>
                  {TEXT_TABS.map((tab) => (
                    <div key={tab.key} className="flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${(lesson[tab.key] ?? "").trim() ? "bg-[var(--lagoon)]" : "bg-[var(--line)]"}`}
                      />
                      {tab.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </form>
    </main>
  );
}

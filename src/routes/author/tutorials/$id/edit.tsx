import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAuthorTutorialFull, updateTutorial } from "#/server/tutorials";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import MarkdownEditor from "#/components/MarkdownEditor";
import MdxRenderer from "#/components/MdxRenderer";

export const Route = createFileRoute("/author/tutorials/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const tutorial = await getAuthorTutorialFull({ data: params.id });
    if (!tutorial) throw notFound();
    return { tutorial };
  },
  component: EditTutorialPage,
});

function EditTutorialPage() {
  const { tutorial: initial } = Route.useLoaderData();
  const [tutorial, setTutorial] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  function setField<K extends keyof typeof tutorial>(
    key: K,
    value: (typeof tutorial)[K]
  ) {
    setTutorial((t) => ({ ...t, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateTutorial({
        data: {
          id: tutorial.id,
          title: tutorial.title,
          slug: tutorial.slug,
          category: tutorial.category ?? undefined,
          contentMdx: tutorial.contentMdx ?? undefined,
          published: tutorial.published,
        },
      });
      setSaveMsg("Saved.");
    } catch {
      setSaveMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  const content = tutorial.contentMdx ?? "";

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3 text-sm">
        <Link
          to="/author/tutorials"
          className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← Tutorials
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">
          Edit tutorial
        </span>
      </div>

      <form onSubmit={handleSave}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="flex-1 text-2xl font-bold text-[var(--sea-ink)]">
            {tutorial.title || "Untitled tutorial"}
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreview((p) => !p)}
              className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
            >
              {preview ? "Edit" : "Preview"}
            </button>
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

        <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
          {/* Editor */}
          <div className="island-shell overflow-hidden rounded-2xl">
            {preview ? (
              <div className="min-h-[480px] px-8 py-8">
                {content.trim() ? (
                  <MdxRenderer content={content} />
                ) : (
                  <p className="text-sm text-[var(--sea-ink-soft)] opacity-40">
                    Nothing written yet.
                  </p>
                )}
              </div>
            ) : (
              <MarkdownEditor
                value={content}
                onChange={(v) => setField("contentMdx", v)}
              />
            )}
          </div>

          {/* Sidebar */}
          <aside className="island-shell h-fit rounded-2xl p-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  required
                  value={tutorial.title}
                  onChange={(e) => setField("title", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  required
                  value={tutorial.slug}
                  onChange={(e) => setField("slug", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={tutorial.category ?? ""}
                  onChange={(e) => setField("category", e.target.value)}
                  placeholder="oop, basics, …"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={tutorial.published}
                  onChange={(e) => setField("published", e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <Label htmlFor="published">Published</Label>
              </div>

              {tutorial.published && (
                <a
                  href={`/tutorials/${tutorial.slug}`}
                  target="_blank"
                  rel="noopener"
                  className="block text-center text-xs text-[var(--lagoon-deep)] hover:underline"
                >
                  View live →
                </a>
              )}
            </div>
          </aside>
        </div>
      </form>
    </main>
  );
}

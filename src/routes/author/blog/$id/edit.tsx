import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAuthorBlogPostFull, updateBlogPost } from "#/server/blog";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import MarkdownEditor from "#/components/MarkdownEditor";
import MdxRenderer from "#/components/MdxRenderer";

export const Route = createFileRoute("/author/blog/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const post = await getAuthorBlogPostFull({ data: params.id });
    if (!post) throw notFound();
    return { post };
  },
  component: EditBlogPostPage,
});

function EditBlogPostPage() {
  const { post: initial } = Route.useLoaderData();
  const [post, setPost] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [tagsInput, setTagsInput] = useState((initial.tags as string[] ?? []).join(", "));

  function setField<K extends keyof typeof post>(key: K, value: (typeof post)[K]) {
    setPost((p) => ({ ...p, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await updateBlogPost({
        data: {
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt ?? undefined,
          category: post.category ?? undefined,
          coverImageUrl: post.coverImageUrl ?? undefined,
          contentMdx: post.contentMdx ?? undefined,
          tags,
          published: post.published,
        },
      });
      setSaveMsg("Saved.");
    } catch {
      setSaveMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  const content = post.contentMdx ?? "";

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3 text-sm">
        <Link
          to="/author/blog"
          className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← Blog posts
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">Edit post</span>
      </div>

      <form onSubmit={handleSave}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="flex-1 text-2xl font-bold text-[var(--sea-ink)]">
            {post.title || "Untitled post"}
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
              <span className="text-sm text-[var(--sea-ink-soft)]">{saveMsg}</span>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          {/* Editor */}
          <div className="island-shell overflow-hidden rounded-2xl">
            {preview ? (
              <div className="min-h-[480px] px-8 py-8">
                {content.trim() ? (
                  <MdxRenderer content={content} />
                ) : (
                  <p className="text-sm text-[var(--sea-ink-soft)] opacity-40">Nothing written yet.</p>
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
                  value={post.title}
                  onChange={(e) => setField("title", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  required
                  value={post.slug}
                  onChange={(e) => setField("slug", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="excerpt">Excerpt</Label>
                <Input
                  id="excerpt"
                  value={post.excerpt ?? ""}
                  onChange={(e) => setField("excerpt", e.target.value)}
                  placeholder="Short summary shown in the article list"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={post.category ?? ""}
                  onChange={(e) => setField("category", e.target.value)}
                  placeholder="abap, mm, architecture, …"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="abap, oop, performance"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="coverImageUrl">Cover Image URL</Label>
                <Input
                  id="coverImageUrl"
                  value={post.coverImageUrl ?? ""}
                  onChange={(e) => setField("coverImageUrl", e.target.value)}
                  placeholder="https://…"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={post.published}
                  onChange={(e) => setField("published", e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <Label htmlFor="published">Published</Label>
              </div>

              {post.published && (
                <a
                  href={`/blog/${post.slug}`}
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

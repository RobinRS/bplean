import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAuthorTutorials, createTutorial } from "#/server/tutorials";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/author/tutorials/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: () => getAuthorTutorials(),
  component: TutorialsIndexPage,
});

function autoSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function TutorialsIndexPage() {
  const initial = Route.useLoaderData();
  const [tutorials] = useState(initial);
  const [form, setForm] = useState({ title: "", slug: "", category: "" });
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const slug = form.slug || autoSlug(form.title);
      const { id } = await createTutorial({
        data: { title: form.title, slug, category: form.category || undefined },
      });
      window.location.href = `/author/tutorials/${id}/edit`;
    } catch (err: any) {
      alert(err.message ?? "Failed to create tutorial.");
      setCreating(false);
    }
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6">
        <Link
          to="/author"
          className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
        >
          ← Author dashboard
        </Link>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">Tutorials</h1>
        <Button onClick={() => setShowForm((s) => !s)} size="sm">
          + New tutorial
        </Button>
      </div>

      {showForm && (
        <div className="island-shell mb-8 rounded-2xl p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            New tutorial
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Title</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((f) => ({
                      ...f,
                      title,
                      slug: f.slug || autoSlug(title),
                    }));
                  }}
                  placeholder="Getting started with ABAP OOP"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                  placeholder="oop, basics, …"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: e.target.value }))
                }
                placeholder={autoSlug(form.title) || "getting-started-abap-oop"}
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" size="sm" disabled={creating}>
                {creating ? "Creating…" : "Create & edit"}
              </Button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {tutorials.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="mb-3 text-[var(--sea-ink-soft)]">No tutorials yet.</p>
          <Button onClick={() => setShowForm(true)} size="sm">
            Write your first tutorial
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {tutorials.map((t) => (
            <div
              key={t.id}
              className="island-shell flex items-center gap-4 rounded-2xl px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                    {t.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      t.published
                        ? "bg-[rgba(47,106,74,0.12)] text-[var(--palm)]"
                        : "bg-[rgba(23,58,64,0.08)] text-[var(--sea-ink-soft)]"
                    }`}
                  >
                    {t.published ? "Published" : "Draft"}
                  </span>
                </div>
                {t.category && (
                  <p className="mt-0.5 text-xs capitalize text-[var(--sea-ink-soft)]">
                    {t.category}
                  </p>
                )}
              </div>
              <Link
                to="/author/tutorials/$id/edit"
                params={{ id: t.id }}
                className="shrink-0 rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Edit
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

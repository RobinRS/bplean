import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAdminModules, createModule, deleteModule } from "#/server/modules-admin";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/author/modules/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: () => getAdminModules(),
  component: ModulesAdminPage,
});

function autoSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ModulesAdminPage() {
  const initial = Route.useLoaderData();
  const [mods, setMods] = useState(initial);
  const [form, setForm] = useState({ title: "", slug: "", abbr: "", category: "", description: "" });
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const slug = form.slug || autoSlug(form.title);
      const { id } = await createModule({
        data: {
          title: form.title,
          slug,
          abbr: form.abbr || undefined,
          category: form.category || undefined,
          description: form.description || undefined,
        },
      });
      window.location.href = `/author/modules/${id}/edit`;
    } catch (err: any) {
      alert(err.message ?? "Failed to create module.");
      setCreating(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteModule({ data: id });
      setMods((prev) => prev.filter((m) => m.id !== id));
    } catch (err: any) {
      alert(err.message ?? "Failed to delete module.");
    } finally {
      setDeleting(null);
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
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">Modules</h1>
        <Button onClick={() => setShowForm((s) => !s)} size="sm">
          + New module
        </Button>
      </div>

      {showForm && (
        <div className="island-shell mb-8 rounded-2xl p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            New module
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((f) => ({ ...f, title, slug: f.slug || autoSlug(title) }));
                  }}
                  placeholder="ABAP Development"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Abbreviation</Label>
                <Input
                  value={form.abbr}
                  onChange={(e) => setForm((f) => ({ ...f, abbr: e.target.value }))}
                  placeholder="ABAP"
                  maxLength={8}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder={autoSlug(form.title) || "abap-development"}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  placeholder="technical, logistics, finance, hr…"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="A short description of this module"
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

      {mods.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="mb-3 text-[var(--sea-ink-soft)]">No modules yet.</p>
          <Button onClick={() => setShowForm(true)} size="sm">
            Create your first module
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {mods.map((m) => (
            <div
              key={m.id}
              className="island-shell flex items-center gap-4 rounded-2xl px-5 py-4"
            >
              {m.abbr && (
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: m.color ?? "var(--lagoon-deep)" }}
                >
                  {m.abbr}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                    {m.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      m.published
                        ? "bg-[rgba(47,106,74,0.12)] text-[var(--palm)]"
                        : "bg-[rgba(23,58,64,0.08)] text-[var(--sea-ink-soft)]"
                    }`}
                  >
                    {m.published ? "Published" : "Draft"}
                  </span>
                </div>
                {m.category && (
                  <p className="mt-0.5 text-xs capitalize text-[var(--sea-ink-soft)]">{m.category}</p>
                )}
                {m.description && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--sea-ink-soft)]">{m.description}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to="/author/modules/$id/edit"
                  params={{ id: m.id }}
                  className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(m.id, m.title)}
                  disabled={deleting === m.id}
                  className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-red-500 transition hover:border-red-300 disabled:opacity-40"
                >
                  {deleting === m.id ? "…" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAllProcesses, createProcess, deleteProcess } from "#/server/processes";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/author/processes/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: () => getAllProcesses(),
  component: ProcessesAdminPage,
});

function ProcessesAdminPage() {
  const initial = Route.useLoaderData();
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState({ title: "", abbr: "" });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await createProcess({ data: { title: form.title, abbr: form.abbr || undefined, steps: [] } });
      const updated = await getAllProcesses();
      setItems(updated);
      setForm({ title: "", abbr: "" });
      setShowForm(false);
    } catch (err: any) {
      alert(err.message ?? "Failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete process "${title}"? This will remove it from all module assignments.`)) return;
    setDeleting(id);
    try {
      await deleteProcess({ data: id });
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message ?? "Failed.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6">
        <Link to="/author" className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]">
          ← Author dashboard
        </Link>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">Processes</h1>
        <Button onClick={() => setShowForm((s) => !s)} size="sm">+ New Process</Button>
      </div>

      {showForm && (
        <div className="island-shell mb-8 rounded-2xl p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">New Process</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Procure-to-Pay"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Abbreviation</Label>
                <Input
                  value={form.abbr}
                  onChange={(e) => setForm((f) => ({ ...f, abbr: e.target.value.toUpperCase() }))}
                  placeholder="P2P"
                  maxLength={8}
                  className="font-mono"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Create & edit steps"}</Button>
              <button type="button" onClick={() => setShowForm(false)} className="text-sm text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {items.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="text-[var(--sea-ink-soft)]">No processes yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <div key={p.id} className="island-shell flex items-start gap-4 rounded-2xl px-5 py-4">
              {p.abbr && (
                <span className="mt-0.5 shrink-0 rounded-lg bg-[var(--chip-bg)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--sea-ink)]">
                  {p.abbr}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[var(--sea-ink)]">{p.title}</p>
                {p.steps.length > 0 && (
                  <p className="mt-1 text-xs text-[var(--sea-ink-soft)]">
                    {p.steps.length} step{p.steps.length !== 1 ? "s" : ""}:{" "}
                    {p.steps.map((s) => s.tcodeCode).join(" → ")}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to="/author/processes/$id/edit"
                  params={{ id: p.id }}
                  className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(p.id, p.title)}
                  disabled={deleting === p.id}
                  className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-red-500 transition hover:border-red-300 disabled:opacity-40"
                >
                  {deleting === p.id ? "…" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

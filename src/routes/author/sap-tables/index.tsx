import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAllSapTables, createSapTable, deleteSapTable } from "#/server/sap-tables-admin";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/author/sap-tables/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: () => getAllSapTables(),
  component: SapTablesAdminPage,
});

function SapTablesAdminPage() {
  const initial = Route.useLoaderData();
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = search
    ? items.filter(
        (t) =>
          t.name.toLowerCase().includes(search.toLowerCase()) ||
          t.description?.toLowerCase().includes(search.toLowerCase())
      )
    : items;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await createSapTable({ data: { name: form.name, description: form.description || undefined } });
      const updated = await getAllSapTables();
      setItems(updated);
      setForm({ name: "", description: "" });
      setShowForm(false);
    } catch (err: any) {
      alert(err.message ?? "Failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete table "${name}"? This will remove it from all module and process assignments.`)) return;
    setDeleting(id);
    try {
      await deleteSapTable({ data: id });
      setItems((prev) => prev.filter((t) => t.id !== id));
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
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">SAP Tables</h1>
        <Button onClick={() => setShowForm((s) => !s)} size="sm">+ New Table</Button>
      </div>

      {showForm && (
        <div className="island-shell mb-8 rounded-2xl p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">New SAP Table</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Table Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.toUpperCase() }))}
                  placeholder="MARA"
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="General Material Data"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Create"}</Button>
              <button type="button" onClick={() => setShowForm(false)} className="text-sm text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="mb-4">
        <Input
          placeholder="Search by name or description…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="text-[var(--sea-ink-soft)]">{search ? "No matches." : "No SAP Tables yet."}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]">
          {filtered.map((t, i) => (
            <div
              key={t.id}
              className={`flex items-center gap-4 px-4 py-3 ${i !== 0 ? "border-t border-[var(--line)]" : ""}`}
            >
              <span className="w-36 shrink-0 font-mono text-sm font-bold text-[var(--lagoon-deep)]">{t.name}</span>
              <span className="flex-1 text-sm text-[var(--sea-ink-soft)]">{t.description ?? "—"}</span>
              <Link
                to="/author/sap-tables/$id/edit"
                params={{ id: t.id }}
                className="shrink-0 rounded-xl border border-[var(--line)] px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
              >
                Edit
              </Link>
              <button
                onClick={() => handleDelete(t.id, t.name)}
                disabled={deleting === t.id}
                className="shrink-0 rounded-xl border border-[var(--line)] px-3 py-1 text-xs font-semibold text-red-500 transition hover:border-red-300 disabled:opacity-40"
              >
                {deleting === t.id ? "…" : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-[var(--sea-ink-soft)]">{items.length} total</p>
    </main>
  );
}

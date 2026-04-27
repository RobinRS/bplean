import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getTcode, updateTcode } from "#/server/tcodes";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Plus, X } from "lucide-react";

export const Route = createFileRoute("/author/tcodes/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const tcode = await getTcode({ data: params.id });
    if (!tcode) throw notFound();
    return { tcode };
  },
  component: EditTcodePage,
});

const TYPE_OPTIONS = ["create", "change", "display", "report", "execute", "config"] as const;

function TagInput({
  label,
  values,
  onChange,
  mono = false,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  mono?: boolean;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  function add() {
    const v = mono ? input.trim().toUpperCase() : input.trim();
    if (!v || values.includes(v)) return;
    onChange([...values, v]);
    setInput("");
  }

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(mono ? e.target.value.toUpperCase() : e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className={mono ? "font-mono" : ""}
        />
        <Button type="button" size="sm" variant="outline" onClick={add}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {values.map((v) => (
            <span
              key={v}
              className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--sea-ink)]"
            >
              {v}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== v))}
                className="text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function EditTcodePage() {
  const { tcode: initial } = Route.useLoaderData();
  const [form, setForm] = useState({
    code: initial.code,
    description: initial.description ?? "",
    longDesc: initial.longDesc ?? "",
    area: initial.area ?? "",
    type: initial.type ?? "",
    modules: (initial.modules as string[]) ?? [],
    relatedTables: (initial.relatedTables as string[]) ?? [],
    relatedTransactions: (initial.relatedTransactions as string[]) ?? [],
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await updateTcode({
        data: {
          id: initial.id,
          code: form.code,
          description: form.description,
          longDesc: form.longDesc || undefined,
          area: form.area || undefined,
          type: (form.type as typeof form.type) || undefined,
          modules: form.modules,
          relatedTables: form.relatedTables,
          relatedTransactions: form.relatedTransactions,
        },
      });
      setMsg("Saved.");
    } catch {
      setMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3 text-sm">
        <Link to="/author/tcodes" className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]">
          ← TCodes
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">Edit {initial.code}</span>
      </div>

      <form onSubmit={handleSave}>
        <div className="mb-6 flex items-center gap-3">
          <h1 className="flex-1 font-mono text-2xl font-bold text-[var(--sea-ink)]">{form.code || "TCode"}</h1>
          <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          {msg && <span className="text-sm text-[var(--sea-ink-soft)]">{msg}</span>}
        </div>

        <div className="space-y-6">
          {/* Basic fields */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--sea-ink-soft)]">Basic</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="code">Code</Label>
                <Input
                  id="code"
                  required
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  className="font-mono"
                  placeholder="MM01"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Short Description</Label>
                <Input
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Create Material Master"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="area">Area</Label>
                <Input
                  id="area"
                  value={form.area}
                  onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                  placeholder="Materials Management"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  className="flex h-9 w-full rounded-md border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-1 text-sm text-[var(--sea-ink)] focus:outline-none"
                >
                  <option value="">— select —</option>
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              <Label htmlFor="longDesc">Long Description</Label>
              <textarea
                id="longDesc"
                value={form.longDesc}
                onChange={(e) => setForm((f) => ({ ...f, longDesc: e.target.value }))}
                rows={4}
                placeholder="Detailed explanation of what this transaction does…"
                className="flex w-full rounded-md border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-2 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)] focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Modules */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--sea-ink-soft)]">Modules</h2>
            <TagInput
              label="SAP Module abbreviations"
              values={form.modules}
              onChange={(v) => setForm((f) => ({ ...f, modules: v }))}
              mono
              placeholder="MM"
            />
          </div>

          {/* Related objects */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--sea-ink-soft)]">Related Objects</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <TagInput
                label="Related Tables"
                values={form.relatedTables}
                onChange={(v) => setForm((f) => ({ ...f, relatedTables: v }))}
                mono
                placeholder="MARA"
              />
              <TagInput
                label="Related Transactions"
                values={form.relatedTransactions}
                onChange={(v) => setForm((f) => ({ ...f, relatedTransactions: v }))}
                mono
                placeholder="MM02"
              />
            </div>
          </div>
        </div>
      </form>
    </main>
  );
}

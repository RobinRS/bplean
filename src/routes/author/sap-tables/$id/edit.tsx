import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getSapTable, updateSapTable } from "#/server/sap-tables-admin";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Plus, X, Trash2 } from "lucide-react";

export const Route = createFileRoute("/author/sap-tables/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const table = await getSapTable({ data: params.id });
    if (!table) throw notFound();
    return { table };
  },
  component: EditSapTablePage,
});

const TABLE_TYPE_OPTIONS = ["transparent", "pool", "cluster", "view"] as const;

type Field = { name: string; type: string; desc: string; key?: boolean };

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

function FieldEditor({ fields, onChange }: { fields: Field[]; onChange: (f: Field[]) => void }) {
  const [newField, setNewField] = useState<Field>({ name: "", type: "", desc: "", key: false });

  function addField() {
    if (!newField.name || !newField.type) return;
    onChange([...fields, { ...newField, name: newField.name.toUpperCase() }]);
    setNewField({ name: "", type: "", desc: "", key: false });
  }

  function updateField(i: number, patch: Partial<Field>) {
    const copy = [...fields];
    copy[i] = { ...copy[i], ...patch };
    onChange(copy);
  }

  function removeField(i: number) {
    onChange(fields.filter((_, idx) => idx !== i));
  }

  return (
    <div className="space-y-3">
      <Label>Table Fields</Label>

      {/* Existing fields */}
      {fields.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
          <table className="w-full text-sm">
            <thead className="bg-[var(--chip-bg)]">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Field</th>
                <th className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Type</th>
                <th className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Description</th>
                <th className="px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-[var(--sea-ink-soft)]">Key</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {fields.map((f, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-[var(--surface-strong)]" : "bg-[var(--chip-bg)]/40"}>
                  <td className="px-3 py-1.5">
                    <Input
                      value={f.name}
                      onChange={(e) => updateField(i, { name: e.target.value.toUpperCase() })}
                      className="h-7 font-mono text-xs"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <Input
                      value={f.type}
                      onChange={(e) => updateField(i, { type: e.target.value })}
                      className="h-7 font-mono text-xs"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <Input
                      value={f.desc}
                      onChange={(e) => updateField(i, { desc: e.target.value })}
                      className="h-7 text-xs"
                    />
                  </td>
                  <td className="px-3 py-1.5 text-center">
                    <input
                      type="checkbox"
                      checked={!!f.key}
                      onChange={(e) => updateField(i, { key: e.target.checked })}
                      className="h-4 w-4 rounded border-[var(--line)]"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <button type="button" onClick={() => removeField(i)} className="text-[var(--sea-ink-soft)] hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add new field */}
      <div className="rounded-xl border border-dashed border-[var(--line)] p-3">
        <p className="mb-2 text-xs font-semibold text-[var(--sea-ink-soft)]">Add Field</p>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_2fr_auto_auto]">
          <Input
            value={newField.name}
            onChange={(e) => setNewField((f) => ({ ...f, name: e.target.value.toUpperCase() }))}
            placeholder="MATNR"
            className="h-8 font-mono text-xs"
          />
          <Input
            value={newField.type}
            onChange={(e) => setNewField((f) => ({ ...f, type: e.target.value }))}
            placeholder="CHAR(18)"
            className="h-8 font-mono text-xs"
          />
          <Input
            value={newField.desc}
            onChange={(e) => setNewField((f) => ({ ...f, desc: e.target.value }))}
            placeholder="Material Number"
            className="h-8 text-xs"
          />
          <label className="flex items-center gap-1.5 text-xs text-[var(--sea-ink-soft)]">
            <input
              type="checkbox"
              checked={!!newField.key}
              onChange={(e) => setNewField((f) => ({ ...f, key: e.target.checked }))}
              className="h-4 w-4 rounded border-[var(--line)]"
            />
            Key
          </label>
          <Button type="button" size="sm" variant="outline" onClick={addField} className="h-8">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function EditSapTablePage() {
  const { table: initial } = Route.useLoaderData();
  const [form, setForm] = useState({
    name: initial.name,
    description: initial.description ?? "",
    longDesc: initial.longDesc ?? "",
    tableType: initial.tableType ?? "",
    modules: (initial.modules as string[]) ?? [],
    fields: (initial.fields as Field[]) ?? [],
    relatedTransactions: (initial.relatedTransactions as string[]) ?? [],
    relatedTables: (initial.relatedTables as string[]) ?? [],
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await updateSapTable({
        data: {
          id: initial.id,
          name: form.name,
          description: form.description,
          longDesc: form.longDesc || undefined,
          tableType: (form.tableType as typeof form.tableType) || undefined,
          modules: form.modules,
          fields: form.fields,
          relatedTransactions: form.relatedTransactions,
          relatedTables: form.relatedTables,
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
        <Link to="/author/sap-tables" className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]">
          ← SAP Tables
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">Edit {initial.name}</span>
      </div>

      <form onSubmit={handleSave}>
        <div className="mb-6 flex items-center gap-3">
          <h1 className="flex-1 font-mono text-2xl font-bold text-[var(--sea-ink)]">{form.name || "Table"}</h1>
          <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          {msg && <span className="text-sm text-[var(--sea-ink-soft)]">{msg}</span>}
        </div>

        <div className="space-y-6">
          {/* Basic fields */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--sea-ink-soft)]">Basic</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Table Name</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.toUpperCase() }))}
                  className="font-mono"
                  placeholder="MARA"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tableType">Table Type</Label>
                <select
                  id="tableType"
                  value={form.tableType}
                  onChange={(e) => setForm((f) => ({ ...f, tableType: e.target.value }))}
                  className="flex h-9 w-full rounded-md border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-1 text-sm text-[var(--sea-ink)] focus:outline-none"
                >
                  <option value="">— select —</option>
                  {TABLE_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="description">Short Description</Label>
                <Input
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="General Material Data"
                />
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              <Label htmlFor="longDesc">Long Description</Label>
              <textarea
                id="longDesc"
                value={form.longDesc}
                onChange={(e) => setForm((f) => ({ ...f, longDesc: e.target.value }))}
                rows={4}
                placeholder="Detailed explanation of what this table stores…"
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

          {/* Fields */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--sea-ink-soft)]">Fields</h2>
            <FieldEditor
              fields={form.fields}
              onChange={(fields) => setForm((f) => ({ ...f, fields }))}
            />
          </div>

          {/* Related objects */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--sea-ink-soft)]">Related Objects</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <TagInput
                label="Related Transactions"
                values={form.relatedTransactions}
                onChange={(v) => setForm((f) => ({ ...f, relatedTransactions: v }))}
                mono
                placeholder="ME21N"
              />
              <TagInput
                label="Related Tables"
                values={form.relatedTables}
                onChange={(v) => setForm((f) => ({ ...f, relatedTables: v }))}
                mono
                placeholder="MARC"
              />
            </div>
          </div>
        </div>
      </form>
    </main>
  );
}

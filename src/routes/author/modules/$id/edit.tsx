import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getAdminModule, updateModule, getPublicModuleRichData } from "#/server/modules-admin";
import { getAllTcodes, setModuleTcodes } from "#/server/tcodes";
import { getAllSapTables, setModuleTables } from "#/server/sap-tables-admin";
import { getAllProcesses, setModuleProcesses } from "#/server/processes";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Plus, X } from "lucide-react";

export const Route = createFileRoute("/author/modules/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const [mod, richData, allTcodes, allTables, allProcesses] = await Promise.all([
      getAdminModule({ data: params.id }),
      getPublicModuleRichData({ data: params.id }),
      getAllTcodes(),
      getAllSapTables(),
      getAllProcesses(),
    ]);
    if (!mod) throw notFound();
    return { mod, richData, allTcodes, allTables, allProcesses };
  },
  component: EditModulePage,
});

const CATEGORY_OPTIONS = [
  { value: "", label: "— none —" },
  { value: "technical", label: "Technical" },
  { value: "logistics", label: "Logistics" },
  { value: "finance", label: "Finance" },
  { value: "hr", label: "HR" },
];

function EditModulePage() {
  const { mod: initial, richData, allTcodes, allTables, allProcesses } = Route.useLoaderData();
  const [mod, setMod] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // TCodes assignment
  const [selectedTcodeIds, setSelectedTcodeIds] = useState<Set<string>>(
    new Set(richData.tcodes.map((t) => t.id))
  );
  const [tcodeSearch, setTcodeSearch] = useState("");
  const [savingTcodes, setSavingTcodes] = useState(false);

  // Tables assignment
  const [selectedTableIds, setSelectedTableIds] = useState<Set<string>>(
    new Set(richData.tables.map((t) => t.id))
  );
  const [tableSearch, setTableSearch] = useState("");
  const [savingTables, setSavingTables] = useState(false);

  // Processes assignment
  const [selectedProcessIds, setSelectedProcessIds] = useState<Set<string>>(
    new Set(richData.processes.map((p) => p.id))
  );
  const [savingProcesses, setSavingProcesses] = useState(false);

  // Topics
  const [topicInput, setTopicInput] = useState("");

  function setField<K extends keyof typeof mod>(key: K, value: (typeof mod)[K]) {
    setMod((m) => ({ ...m, [key]: value }));
  }

  function addTopic() {
    const trimmed = topicInput.trim();
    if (!trimmed) return;
    const current = mod.topics ?? [];
    if (!current.includes(trimmed)) setField("topics", [...current, trimmed]);
    setTopicInput("");
  }

  function removeTopic(t: string) {
    setField("topics", (mod.topics ?? []).filter((x) => x !== t));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateModule({
        data: {
          id: mod.id,
          slug: mod.slug,
          title: mod.title,
          abbr: mod.abbr ?? undefined,
          description: mod.description ?? undefined,
          longDescription: mod.longDescription ?? null,
          topics: mod.topics ?? null,
          icon: mod.icon ?? undefined,
          color: mod.color ?? undefined,
          border: (mod as any).border ?? undefined,
          abbrColor: (mod as any).abbrColor ?? undefined,
          bg: (mod as any).bg ?? undefined,
          docBook: (mod as any).docBook ?? null,
          docSlug: (mod as any).docSlug ?? null,
          category: mod.category ?? undefined,
          sortOrder: mod.sortOrder,
          published: mod.published,
        },
      });
      setSaveMsg("Saved.");
    } catch {
      setSaveMsg("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveTcodes() {
    setSavingTcodes(true);
    try {
      await setModuleTcodes({ data: { moduleId: mod.id, tcodeIds: [...selectedTcodeIds] } });
    } catch (err: any) {
      alert(err.message ?? "Failed.");
    } finally {
      setSavingTcodes(false);
    }
  }

  async function handleSaveTables() {
    setSavingTables(true);
    try {
      await setModuleTables({ data: { moduleId: mod.id, tableIds: [...selectedTableIds] } });
    } catch (err: any) {
      alert(err.message ?? "Failed.");
    } finally {
      setSavingTables(false);
    }
  }

  async function handleSaveProcesses() {
    setSavingProcesses(true);
    try {
      await setModuleProcesses({ data: { moduleId: mod.id, processIds: [...selectedProcessIds] } });
    } catch (err: any) {
      alert(err.message ?? "Failed.");
    } finally {
      setSavingProcesses(false);
    }
  }

  const filteredTcodes = allTcodes.filter(
    (t) =>
      t.code.toLowerCase().includes(tcodeSearch.toLowerCase()) ||
      t.description?.toLowerCase().includes(tcodeSearch.toLowerCase())
  );

  const filteredTables = allTables.filter(
    (t) =>
      t.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
      t.description?.toLowerCase().includes(tableSearch.toLowerCase())
  );

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3 text-sm">
        <Link to="/author/modules" className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]">
          ← Modules
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">Edit module</span>
      </div>

      {/* ── Basic fields ───────────────────────────────────────────────────────── */}
      <form onSubmit={handleSave}>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="flex-1 text-2xl font-bold text-[var(--sea-ink)]">{mod.title || "Untitled module"}</h1>
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            {saveMsg && <span className="text-sm text-[var(--sea-ink-soft)]">{saveMsg}</span>}
          </div>
        </div>

        <div className="island-shell mb-8 rounded-2xl p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" required value={mod.title} onChange={(e) => setField("title", e.target.value)} placeholder="ABAP Development" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="abbr">Abbreviation</Label>
              <Input id="abbr" value={mod.abbr ?? ""} onChange={(e) => setField("abbr", e.target.value)} placeholder="ABAP" maxLength={8} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" required value={mod.slug} onChange={(e) => setField("slug", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={mod.category ?? ""}
                onChange={(e) => setField("category", e.target.value || null)}
                className="h-8 w-full rounded-none border border-input bg-transparent px-2.5 py-1 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
              >
                {CATEGORY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Short description</Label>
              <Input
                id="description"
                value={mod.description ?? ""}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="A short description visible on module cards"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="longDescription">Long description</Label>
              <textarea
                id="longDescription"
                value={mod.longDescription ?? ""}
                onChange={(e) => setField("longDescription", e.target.value)}
                rows={6}
                className="w-full resize-y rounded-none border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                placeholder="Full description shown on the module page. Supports **bold** markdown."
              />
            </div>

            {/* Topics */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Topics</Label>
              <div className="flex flex-wrap gap-2 rounded-none border border-input bg-transparent p-2">
                {(mod.topics ?? []).map((t) => (
                  <span key={t} className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--sea-ink-soft)]">
                    {t}
                    <button type="button" onClick={() => removeTopic(t)} className="ml-0.5 text-[var(--sea-ink-soft)] hover:text-red-500">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTopic(); } }}
                  placeholder="Add topic…"
                  className="min-w-24 bg-transparent text-xs outline-none placeholder:text-[var(--sea-ink-soft)]"
                />
              </div>
              <p className="text-[10px] text-[var(--sea-ink-soft)]">Press Enter to add. Topics appear as chips on the module page.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="color">Accent color (rgba)</Label>
              <Input id="color" value={mod.color ?? ""} onChange={(e) => setField("color", e.target.value)} placeholder="rgba(79,184,178,0.10)" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="border">Border color (rgba)</Label>
              <Input id="border" value={(mod as any).border ?? ""} onChange={(e) => setField("border" as any, e.target.value)} placeholder="rgba(79,184,178,0.30)" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="abbrColor">Abbr Tailwind color class</Label>
              <Input id="abbrColor" value={(mod as any).abbrColor ?? ""} onChange={(e) => setField("abbrColor" as any, e.target.value)} placeholder="text-teal-500" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bg">Background gradient (CSS)</Label>
              <Input id="bg" value={(mod as any).bg ?? ""} onChange={(e) => setField("bg" as any, e.target.value)} placeholder="linear-gradient(135deg,…)" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="docBook">Doc book</Label>
              <Input id="docBook" value={(mod as any).docBook ?? ""} onChange={(e) => setField("docBook" as any, e.target.value || null)} placeholder="developer / functional / admin" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="docSlug">Doc page slug</Label>
              <Input id="docSlug" value={(mod as any).docSlug ?? ""} onChange={(e) => setField("docSlug" as any, e.target.value || null)} placeholder="mm-overview" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sortOrder">Sort order</Label>
              <Input id="sortOrder" type="number" value={mod.sortOrder} onChange={(e) => setField("sortOrder", Number(e.target.value))} min={0} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="icon">Icon (emoji or URL)</Label>
              <Input id="icon" value={mod.icon ?? ""} onChange={(e) => setField("icon", e.target.value)} placeholder="📦 or https://…" />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input type="checkbox" id="published" checked={mod.published} onChange={(e) => setField("published", e.target.checked)} className="h-4 w-4 rounded" />
              <Label htmlFor="published">Published</Label>
            </div>
          </div>
        </div>
      </form>

      {/* ── TCodes assignment ──────────────────────────────────────────────────── */}
      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">Transactions (TCodes)</h2>
            <p className="text-xs text-[var(--sea-ink-soft)]">
              {selectedTcodeIds.size} selected.{" "}
              <Link to="/author/tcodes" className="text-[var(--lagoon-deep)] no-underline hover:underline">Manage TCodes →</Link>
            </p>
          </div>
          <Button size="sm" onClick={handleSaveTcodes} disabled={savingTcodes}>
            {savingTcodes ? "Saving…" : "Save TCodes"}
          </Button>
        </div>

        {allTcodes.length === 0 ? (
          <div className="island-shell rounded-2xl px-6 py-8 text-center">
            <p className="mb-2 text-sm text-[var(--sea-ink-soft)]">No TCodes in the registry yet.</p>
            <Link to="/author/tcodes" className="text-xs font-semibold text-[var(--lagoon-deep)] no-underline hover:underline">Create TCodes →</Link>
          </div>
        ) : (
          <div className="island-shell rounded-2xl p-4">
            <Input
              placeholder="Search TCodes…"
              value={tcodeSearch}
              onChange={(e) => setTcodeSearch(e.target.value)}
              className="mb-3"
            />
            <div className="max-h-64 overflow-y-auto space-y-1">
              {filteredTcodes.map((t) => {
                const checked = selectedTcodeIds.has(t.id);
                return (
                  <label key={t.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-[var(--chip-bg)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setSelectedTcodeIds((prev) => {
                          const next = new Set(prev);
                          if (checked) next.delete(t.id); else next.add(t.id);
                          return next;
                        });
                      }}
                      className="h-4 w-4"
                    />
                    <span className="w-28 shrink-0 font-mono text-sm font-bold text-[var(--lagoon-deep)]">{t.code}</span>
                    <span className="flex-1 text-sm text-[var(--sea-ink-soft)]">{t.description ?? ""}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ── Tables assignment ──────────────────────────────────────────────────── */}
      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">SAP Tables</h2>
            <p className="text-xs text-[var(--sea-ink-soft)]">
              {selectedTableIds.size} selected.{" "}
              <Link to="/author/sap-tables" className="text-[var(--lagoon-deep)] no-underline hover:underline">Manage Tables →</Link>
            </p>
          </div>
          <Button size="sm" onClick={handleSaveTables} disabled={savingTables}>
            {savingTables ? "Saving…" : "Save Tables"}
          </Button>
        </div>

        {allTables.length === 0 ? (
          <div className="island-shell rounded-2xl px-6 py-8 text-center">
            <p className="mb-2 text-sm text-[var(--sea-ink-soft)]">No SAP Tables in the registry yet.</p>
            <Link to="/author/sap-tables" className="text-xs font-semibold text-[var(--lagoon-deep)] no-underline hover:underline">Create Tables →</Link>
          </div>
        ) : (
          <div className="island-shell rounded-2xl p-4">
            <Input
              placeholder="Search tables…"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="mb-3"
            />
            <div className="max-h-64 overflow-y-auto space-y-1">
              {filteredTables.map((t) => {
                const checked = selectedTableIds.has(t.id);
                return (
                  <label key={t.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-[var(--chip-bg)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setSelectedTableIds((prev) => {
                          const next = new Set(prev);
                          if (checked) next.delete(t.id); else next.add(t.id);
                          return next;
                        });
                      }}
                      className="h-4 w-4"
                    />
                    <span className="w-36 shrink-0 font-mono text-sm font-bold text-[var(--lagoon-deep)]">{t.name}</span>
                    <span className="flex-1 text-sm text-[var(--sea-ink-soft)]">{t.description ?? ""}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ── Processes assignment ───────────────────────────────────────────────── */}
      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--sea-ink)]">Business Processes</h2>
            <p className="text-xs text-[var(--sea-ink-soft)]">
              {selectedProcessIds.size} selected.{" "}
              <Link to="/author/processes" className="text-[var(--lagoon-deep)] no-underline hover:underline">Manage Processes →</Link>
            </p>
          </div>
          <Button size="sm" onClick={handleSaveProcesses} disabled={savingProcesses}>
            {savingProcesses ? "Saving…" : "Save Processes"}
          </Button>
        </div>

        {allProcesses.length === 0 ? (
          <div className="island-shell rounded-2xl px-6 py-8 text-center">
            <p className="mb-2 text-sm text-[var(--sea-ink-soft)]">No processes defined yet.</p>
            <Link to="/author/processes" className="text-xs font-semibold text-[var(--lagoon-deep)] no-underline hover:underline">Create Processes →</Link>
          </div>
        ) : (
          <div className="island-shell rounded-2xl p-4">
            <div className="space-y-2">
              {allProcesses.map((p) => {
                const checked = selectedProcessIds.has(p.id);
                return (
                  <label key={p.id} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 transition hover:bg-[var(--chip-bg)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setSelectedProcessIds((prev) => {
                          const next = new Set(prev);
                          if (checked) next.delete(p.id); else next.add(p.id);
                          return next;
                        });
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {p.abbr && (
                          <span className="rounded-md bg-[var(--chip-bg)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--sea-ink)]">
                            {p.abbr}
                          </span>
                        )}
                        <span className="text-sm font-semibold text-[var(--sea-ink)]">{p.title}</span>
                      </div>
                      {p.steps.length > 0 && (
                        <p className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">
                          {p.steps.map((s) => s.tcodeCode).join(" → ")}
                        </p>
                      )}
                    </div>
                    <Link
                      to="/author/processes/$id/edit"
                      params={{ id: p.id }}
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 self-center rounded-lg border border-[var(--line)] px-2 py-1 text-[10px] font-semibold text-[var(--sea-ink-soft)] no-underline transition hover:text-[var(--sea-ink)]"
                    >
                      Edit
                    </Link>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { getProcess, updateProcess } from "#/server/processes";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { GripVertical, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/author/processes/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const proc = await getProcess({ data: params.id });
    if (!proc) throw notFound();
    return { proc };
  },
  component: EditProcessPage,
});

type Step = { tcodeCode: string; label: string };

function EditProcessPage() {
  const { proc: initial } = Route.useLoaderData();
  const [title, setTitle] = useState(initial.title);
  const [abbr, setAbbr] = useState(initial.abbr ?? "");
  const [steps, setSteps] = useState<Step[]>(
    initial.steps.map((s) => ({ tcodeCode: s.tcodeCode, label: s.label }))
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function addStep() {
    setSteps((prev) => [...prev, { tcodeCode: "", label: "" }]);
  }

  function removeStep(i: number) {
    setSteps((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateStep(i: number, field: keyof Step, value: string) {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  }

  function moveStep(from: number, to: number) {
    if (to < 0 || to >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await updateProcess({
        data: {
          id: initial.id,
          title,
          abbr: abbr || undefined,
          steps: steps
            .filter((s) => s.tcodeCode.trim())
            .map((s, i) => ({ tcodeCode: s.tcodeCode.toUpperCase().trim(), label: s.label, stepOrder: i })),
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
        <Link to="/author/processes" className="text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]">
          ← Processes
        </Link>
        <span className="text-[var(--line)]">/</span>
        <span className="font-semibold text-[var(--sea-ink)]">Edit process</span>
      </div>

      <form onSubmit={handleSave}>
        <div className="mb-6 flex items-center gap-3">
          <h1 className="flex-1 text-2xl font-bold text-[var(--sea-ink)]">{title || "Process"}</h1>
          <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          {msg && <span className="text-sm text-[var(--sea-ink-soft)]">{msg}</span>}
        </div>

        {/* Basic fields */}
        <div className="island-shell mb-6 rounded-2xl p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Procure-to-Pay"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="abbr">Abbreviation</Label>
              <Input
                id="abbr"
                value={abbr}
                onChange={(e) => setAbbr(e.target.value.toUpperCase())}
                placeholder="P2P"
                maxLength={8}
                className="font-mono"
              />
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="island-shell rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">Steps</h2>
            <button
              type="button"
              onClick={addStep}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
            >
              <Plus className="h-3 w-3" /> Add step
            </button>
          </div>

          {steps.length === 0 && (
            <p className="py-4 text-center text-sm text-[var(--sea-ink-soft)]">No steps yet. Add a step to define the process flow.</p>
          )}

          <div className="space-y-2">
            {steps.map((step, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-2">
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveStep(i, i - 1)}
                    disabled={i === 0}
                    className="text-[var(--sea-ink-soft)] disabled:opacity-20 hover:text-[var(--sea-ink)]"
                    title="Move up"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(i, i + 1)}
                    disabled={i === steps.length - 1}
                    className="text-[var(--sea-ink-soft)] disabled:opacity-20 hover:text-[var(--sea-ink)]"
                    title="Move down"
                  >
                    ▼
                  </button>
                </div>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--sea-ink)]/10 text-[10px] font-bold text-[var(--sea-ink-soft)]">
                  {i + 1}
                </span>
                <Input
                  value={step.tcodeCode}
                  onChange={(e) => updateStep(i, "tcodeCode", e.target.value.toUpperCase())}
                  placeholder="ME51N"
                  className="w-28 shrink-0 font-mono text-xs"
                />
                <Input
                  value={step.label}
                  onChange={(e) => updateStep(i, "label", e.target.value)}
                  placeholder="Step description"
                  className="flex-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeStep(i)}
                  className="shrink-0 text-red-400 transition hover:text-red-600"
                  title="Remove step"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>
    </main>
  );
}

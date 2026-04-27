import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import {
  getAllSponsors,
  createSponsor,
  updateSponsor,
  deleteSponsor,
} from "#/server/sponsors";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

type Tier = "bronze" | "silver" | "gold" | "platinum";

const TIERS: Tier[] = ["platinum", "gold", "silver", "bronze"];
const TIER_COLORS: Record<Tier, string> = {
  platinum: "bg-[rgba(200,200,220,0.15)] text-[#6b6b9a]",
  gold: "bg-[rgba(255,215,0,0.12)] text-[#8a6a00]",
  silver: "bg-[rgba(180,180,180,0.12)] text-[var(--sea-ink-soft)]",
  bronze: "bg-[rgba(180,100,40,0.1)] text-[#8a4a1a]",
};

export const Route = createFileRoute("/author/sponsors")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "admin") throw redirect({ to: "/author" });
  },
  loader: () => getAllSponsors(),
  component: SponsorAdminPage,
});

const EMPTY_FORM = {
  company: "",
  tier: "bronze" as Tier,
  logoUrl: "",
  websiteUrl: "",
  active: true,
};

function SponsorAdminPage() {
  const initial = Route.useLoaderData();
  const [sponsors, setSponsors] = useState(initial);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function startEdit(s: (typeof sponsors)[0]) {
    setEditingId(s.id);
    setForm({
      company: s.company,
      tier: s.tier as Tier,
      logoUrl: s.logoUrl ?? "",
      websiteUrl: s.websiteUrl ?? "",
      active: s.active,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const normalized = {
        company: form.company,
        tier: form.tier,
        logoUrl: form.logoUrl || null,
        websiteUrl: form.websiteUrl || null,
        active: form.active,
      };
      if (editingId) {
        await updateSponsor({
          data: {
            id: editingId,
            ...normalized,
            logoUrl: normalized.logoUrl ?? undefined,
            websiteUrl: normalized.websiteUrl ?? undefined,
          },
        });
        setSponsors((prev) =>
          prev.map((s) => (s.id === editingId ? { ...s, ...normalized } : s))
        );
        setMsg("Updated.");
        cancelEdit();
      } else {
        const { id } = await createSponsor({
          data: {
            ...normalized,
            logoUrl: normalized.logoUrl ?? undefined,
            websiteUrl: normalized.websiteUrl ?? undefined,
          },
        });
        setSponsors((prev) => [
          { id, createdAt: new Date(), ...normalized },
          ...prev,
        ]);
        setMsg("Created.");
        setForm(EMPTY_FORM);
      }
    } catch {
      setMsg("Error saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this sponsor?")) return;
    await deleteSponsor({ data: id });
    setSponsors((prev) => prev.filter((s) => s.id !== id));
  }

  async function toggleActive(s: (typeof sponsors)[0]) {
    await updateSponsor({ data: { id: s.id, active: !s.active } });
    setSponsors((prev) =>
      prev.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x))
    );
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8">
        <a
          href="/author"
          className="mb-4 inline-block text-sm text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
        >
          ← Author dashboard
        </a>
        <h1 className="text-3xl font-bold text-[var(--sea-ink)]">
          Manage sponsors
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Sponsor list */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">
            Current sponsors
          </h2>
          {sponsors.length === 0 ? (
            <div className="island-shell rounded-2xl px-8 py-10 text-center">
              <p className="text-[var(--sea-ink-soft)]">No sponsors yet.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {sponsors.map((s) => (
                <div
                  key={s.id}
                  className={`island-shell flex items-center gap-4 rounded-2xl px-5 py-4 ${!s.active ? "opacity-50" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--sea-ink)]">
                        {s.company}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${TIER_COLORS[s.tier as Tier]}`}
                      >
                        {s.tier}
                      </span>
                      {!s.active && (
                        <span className="shrink-0 rounded-full bg-[rgba(23,58,64,0.08)] px-2 py-0.5 text-[10px] font-semibold text-[var(--sea-ink-soft)]">
                          Inactive
                        </span>
                      )}
                    </div>
                    {s.websiteUrl && (
                      <p className="mt-0.5 truncate text-xs text-[var(--sea-ink-soft)]">
                        {s.websiteUrl}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleActive(s)}
                      className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
                    >
                      {s.active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(s)}
                      className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-semibold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      className="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-400 transition hover:text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Form */}
        <aside className="island-shell h-fit rounded-2xl p-6">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
            {editingId ? "Edit sponsor" : "Add sponsor"}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="company">Company name</Label>
              <Input
                id="company"
                required
                value={form.company}
                onChange={(e) =>
                  setForm((f) => ({ ...f, company: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tier">Tier</Label>
              <select
                id="tier"
                value={form.tier}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tier: e.target.value as Tier }))
                }
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)]"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                type="url"
                placeholder="https://…"
                value={form.logoUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, logoUrl: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="websiteUrl">Website URL</Label>
              <Input
                id="websiteUrl"
                type="url"
                placeholder="https://…"
                value={form.websiteUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, websiteUrl: e.target.value }))
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="active"
                checked={form.active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, active: e.target.checked }))
                }
                className="h-4 w-4 rounded"
              />
              <Label htmlFor="active">Active (visible on site)</Label>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Update" : "Add sponsor"}
              </Button>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-sm text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
                >
                  Cancel
                </button>
              )}
              {msg && (
                <span className="text-sm text-[var(--sea-ink-soft)]">
                  {msg}
                </span>
              )}
            </div>
          </form>
        </aside>
      </div>
    </main>
  );
}

import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import { createProject, getProjectCategories } from "#/server/projects";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/author/projects/new")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: async () => {
    const categories = await getProjectCategories();
    return { categories };
  },
  component: NewProjectPage,
});

function autoSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function NewProjectPage() {
  const { categories } = Route.useLoaderData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    slug: "",
    shortDescription: "",
    githubRepo: "",
    downloadUrl: "",
    readmeUrl: "",
    pricingCents: 0,
    categoryId: "",
    published: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { id } = await createProject({
        data: {
          title: form.title,
          slug: form.slug || autoSlug(form.title),
          shortDescription: form.shortDescription || undefined,
          githubRepo: form.githubRepo,
          downloadUrl: form.downloadUrl || undefined,
          readmeUrl: form.readmeUrl || undefined,
          pricingCents: form.pricingCents,
          categoryId: form.categoryId || undefined,
          published: form.published,
        },
      });
      navigate({ to: "/author/projects/$id/edit", params: { id } });
    } catch (err: any) {
      setError(err.message ?? "Failed to create project.");
      setLoading(false);
    }
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--sea-ink)]">
          New project
        </h1>
      </div>

      <div className="island-shell max-w-xl rounded-2xl p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="My ABAP Tool"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder={autoSlug(form.title) || "my-abap-tool"}
            />
            <p className="text-xs text-[var(--sea-ink-soft)]">
              Leave blank to auto-generate from title.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="shortDescription">Short description</Label>
            <Input
              id="shortDescription"
              value={form.shortDescription}
              onChange={(e) =>
                setForm((f) => ({ ...f, shortDescription: e.target.value }))
              }
              placeholder="One sentence shown on project cards"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="githubRepo">GitHub repo (owner/repo)</Label>
            <Input
              id="githubRepo"
              required
              value={form.githubRepo}
              onChange={(e) =>
                setForm((f) => ({ ...f, githubRepo: e.target.value }))
              }
              placeholder="username/my-abap-tool"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="downloadUrl">Download URL (optional)</Label>
            <Input
              id="downloadUrl"
              value={form.downloadUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, downloadUrl: e.target.value }))
              }
              placeholder="https://github.com/…/releases/download/…/tool.zip"
            />
            <p className="text-xs text-[var(--sea-ink-soft)]">
              If blank, the main branch ZIP from GitHub is used.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="readmeUrl">README URL (raw GitHub)</Label>
            <Input
              id="readmeUrl"
              value={form.readmeUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, readmeUrl: e.target.value }))
              }
              placeholder="https://raw.githubusercontent.com/…/main/README.md"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pricingCents">
              Suggested price (€ cents, 0 = free)
            </Label>
            <Input
              id="pricingCents"
              type="number"
              min={0}
              step={1}
              value={form.pricingCents}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  pricingCents: parseInt(e.target.value) || 0,
                }))
              }
              placeholder="e.g. 500 = €5.00"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={form.categoryId}
              onChange={(e) =>
                setForm((f) => ({ ...f, categoryId: e.target.value }))
              }
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--sea-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            >
              <option value="">— No category —</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) =>
                setForm((f) => ({ ...f, published: e.target.checked }))
              }
              className="accent-[var(--lagoon-deep)]"
            />
            <span className="text-sm text-[var(--sea-ink)]">
              Publish immediately
            </span>
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Create project"}
          </Button>
        </form>
      </div>
    </main>
  );
}

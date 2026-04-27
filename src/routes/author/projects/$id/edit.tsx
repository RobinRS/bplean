import {
  createFileRoute,
  redirect,
  notFound,
} from "@tanstack/react-router";
import { useState } from "react";
import { getSession } from "#/server/auth/session";
import {
  getAuthorProjectFull,
  getProjectCategories,
  getAuthorPaymentInfo,
  updateProject,
  addProjectImage,
  removeProjectImage,
  upsertAuthorPaymentInfo,
} from "#/server/projects";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Trash2, Plus } from "lucide-react";

export const Route = createFileRoute("/author/projects/$id/edit")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin" });
    if (session.user.role !== "author" && session.user.role !== "admin")
      throw redirect({ to: "/" });
  },
  loader: async ({ params }) => {
    const [project, categories, paymentInfo] = await Promise.all([
      getAuthorProjectFull({ data: params.id }),
      getProjectCategories(),
      getAuthorPaymentInfo(),
    ]);
    if (!project) throw notFound();
    return { project, categories, paymentInfo };
  },
  component: EditProjectPage,
});

function autoSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function EditProjectPage() {
  const { project: initial, categories, paymentInfo: initialPayment } =
    Route.useLoaderData();

  const [form, setForm] = useState({
    title: initial.title,
    slug: initial.slug,
    shortDescription: initial.shortDescription ?? "",
    githubRepo: initial.githubRepo,
    downloadUrl: initial.downloadUrl ?? "",
    readmeUrl: initial.readmeUrl ?? "",
    pricingCents: initial.pricingCents,
    categoryId: initial.categoryId ?? "",
    published: initial.published,
  });

  const [images, setImages] = useState(initial.images);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageCaption, setNewImageCaption] = useState("");

  const [payment, setPayment] = useState({
    legalName: initialPayment?.legalName ?? "",
    iban: initialPayment?.iban ?? "",
  });

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [addingImage, setAddingImage] = useState(false);
  const [paymentSaved, setPaymentSaved] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateProject({
        data: {
          id: initial.id,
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
    } catch (err: any) {
      setError(err.message ?? "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddImage() {
    if (!newImageUrl.trim()) return;
    setAddingImage(true);
    try {
      const { id } = await addProjectImage({
        data: {
          projectId: initial.id,
          url: newImageUrl.trim(),
          caption: newImageCaption.trim() || undefined,
          order: images.length,
        },
      });
      setImages((prev) => [
        ...prev,
        {
          id,
          projectId: initial.id,
          url: newImageUrl.trim(),
          caption: newImageCaption.trim() || null,
          order: images.length,
        },
      ]);
      setNewImageUrl("");
      setNewImageCaption("");
    } catch {}
    setAddingImage(false);
  }

  async function handleRemoveImage(imageId: string) {
    await removeProjectImage({ data: imageId });
    setImages((prev) => prev.filter((i) => i.id !== imageId));
  }

  async function handleSavePayment(e: React.FormEvent) {
    e.preventDefault();
    setSavingPayment(true);
    try {
      await upsertAuthorPaymentInfo({ data: payment });
      setPaymentSaved(true);
      setTimeout(() => setPaymentSaved(false), 2500);
    } catch {}
    setSavingPayment(false);
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      <div className="mb-8 flex items-start justify-between">
        <h1 className="text-2xl font-bold text-[var(--sea-ink)]">
          Edit project
        </h1>
        <a
          href={`/projects/${form.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[var(--lagoon-deep)] hover:underline"
        >
          Preview ↗
        </a>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Main form */}
        <div className="min-w-0 flex-1 space-y-8">
          {/* Project details */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-5 text-base font-semibold text-[var(--sea-ink)]">
              Project details
            </h2>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, slug: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="shortDescription">Short description</Label>
                <Input
                  id="shortDescription"
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      shortDescription: e.target.value,
                    }))
                  }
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
                  placeholder="username/repo"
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
                  placeholder="https://github.com/…/releases/…/tool.zip"
                />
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
                  Suggested price (€ cents)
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
                />
                <p className="text-xs text-[var(--sea-ink-soft)]">
                  0 = free. 500 = €5.00 / month.
                </p>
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
                <span className="text-sm text-[var(--sea-ink)]">Published</span>
              </label>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </form>
          </div>

          {/* Gallery images */}
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-5 text-base font-semibold text-[var(--sea-ink)]">
              Gallery images
            </h2>
            <p className="mb-4 text-xs text-[var(--sea-ink-soft)]">
              Host images on GitHub (e.g. in the repo's{" "}
              <code>docs/screenshots/</code> folder) and paste the raw URL here.
            </p>

            <div className="space-y-3">
              {images.map((img, i) => (
                <div
                  key={img.id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3"
                >
                  <img
                    src={img.url}
                    alt={img.caption ?? `Image ${i + 1}`}
                    className="h-12 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-[var(--sea-ink-soft)]">
                      {img.url}
                    </p>
                    {img.caption && (
                      <p className="text-xs font-medium text-[var(--sea-ink)]">
                        {img.caption}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveImage(img.id)}
                    className="shrink-0 rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              <Input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://raw.githubusercontent.com/…/screenshot.png"
              />
              <Input
                value={newImageCaption}
                onChange={(e) => setNewImageCaption(e.target.value)}
                placeholder="Caption (optional)"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddImage}
                disabled={addingImage || !newImageUrl.trim()}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                {addingImage ? "Adding…" : "Add image"}
              </Button>
            </div>
          </div>
        </div>

        {/* Payment info sidebar */}
        <div className="w-full shrink-0 lg:w-72 xl:w-80">
          <div className="island-shell rounded-2xl p-6">
            <h2 className="mb-1 text-base font-semibold text-[var(--sea-ink)]">
              Payment info
            </h2>
            <p className="mb-5 text-xs text-[var(--sea-ink-soft)]">
              Shown in the download TOS dialog so users know where to send
              voluntary payments.
            </p>
            <form onSubmit={handleSavePayment} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="legalName">Legal name</Label>
                <Input
                  id="legalName"
                  value={payment.legalName}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, legalName: e.target.value }))
                  }
                  placeholder="Jane Doe"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="iban">IBAN</Label>
                <Input
                  id="iban"
                  value={payment.iban}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, iban: e.target.value }))
                  }
                  placeholder="DE89 3704 0044 0532 0130 00"
                />
              </div>
              <Button type="submit" disabled={savingPayment} className="w-full">
                {paymentSaved
                  ? "Saved ✓"
                  : savingPayment
                    ? "Saving…"
                    : "Save payment info"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

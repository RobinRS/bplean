import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { getProject } from "#/server/projects";
import ProjectGallery from "#/components/ProjectGallery";
import TosDownloadDialog from "#/components/TosDownloadDialog";
import MdxRenderer from "#/components/MdxRenderer";
import { Github, ExternalLink, Tag } from "lucide-react";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ params }) => {
    const project = await getProject({ data: params.slug });
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.project;
    if (!p) return {};
    return {
      meta: [
        { title: `${p.title} — bplean Projects` },
        { name: "description", content: p.shortDescription ?? p.title },
        { property: "og:title", content: p.title },
        { property: "og:description", content: p.shortDescription ?? "" },
        {
          property: "og:url",
          content: `https://bplean.com/projects/${p.slug}`,
        },
      ],
      links: [
        {
          rel: "canonical",
          href: `https://bplean.com/projects/${p.slug}`,
        },
      ],
    };
  },
  component: ProjectPage,
});

function formatPrice(cents: number) {
  if (cents === 0) return "Free";
  return `€${(cents / 100).toFixed(2)} / month`;
}

function ProjectPage() {
  const { project } = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      {/* Breadcrumb */}
      <nav className="mb-6 text-xs text-[var(--sea-ink-soft)]">
        <Link to="/projects" className="hover:text-[var(--sea-ink)]">
          Projects
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-[var(--sea-ink)]">{project.title}</span>
      </nav>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Left column — gallery + README */}
        <div className="min-w-0 flex-1">
          {project.images.length > 0 && (
            <div className="mb-8">
              <ProjectGallery images={project.images} />
            </div>
          )}

          {/* Full description from README */}
          {project.readmeContent && (
            <section>
              <h2 className="mb-4 text-lg font-bold text-[var(--sea-ink)]">
                Documentation
              </h2>
              <div className="island-shell rounded-2xl p-6">
                <MdxRenderer content={project.readmeContent} />
              </div>
            </section>
          )}
        </div>

        {/* Right sidebar — info + actions */}
        <aside className="w-full shrink-0 lg:sticky lg:top-20 lg:w-72 xl:w-80">
          <div className="island-shell rounded-2xl p-5">
            {/* Category */}
            {project.categoryName && (
              <div className="mb-3 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-[var(--lagoon-deep)]" />
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--lagoon-deep)]">
                  {project.categoryName}
                </span>
              </div>
            )}

            <h1 className="mb-1 text-xl font-bold text-[var(--sea-ink)]">
              {project.title}
            </h1>

            {project.authorName && (
              <p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
                by {project.authorName}
              </p>
            )}

            {project.shortDescription && (
              <p className="mb-5 text-sm leading-relaxed text-[var(--sea-ink-soft)]">
                {project.shortDescription}
              </p>
            )}

            {/* Pricing */}
            <div className="mb-5 rounded-xl border border-[var(--line)] bg-[var(--sand)] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Suggested price
              </p>
              <p className="mt-0.5 text-xl font-bold text-[var(--sea-ink)]">
                {formatPrice(project.pricingCents)}
              </p>
              {project.pricingCents > 0 && (
                <p className="mt-1 text-[11px] leading-snug text-[var(--sea-ink-soft)]">
                  Pay by invoice if used in daily production. Voluntary — not
                  enforced.
                </p>
              )}
            </div>

            {/* Download */}
            {project.downloadUrl ? (
              <TosDownloadDialog
                downloadUrl={project.downloadUrl}
                pricingCents={project.pricingCents}
                paymentInfo={project.paymentInfo}
                projectTitle={project.title}
              />
            ) : (
              <TosDownloadDialog
                downloadUrl={`https://github.com/${project.githubRepo}/archive/refs/heads/main.zip`}
                pricingCents={project.pricingCents}
                paymentInfo={project.paymentInfo}
                projectTitle={project.title}
              />
            )}

            {/* GitHub link */}
            <a
              href={`https://github.com/${project.githubRepo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:border-[var(--lagoon)] hover:text-[var(--lagoon-deep)]"
            >
              <Github className="h-4 w-4" />
              View on GitHub
              <ExternalLink className="ml-auto h-3.5 w-3.5 opacity-50" />
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}

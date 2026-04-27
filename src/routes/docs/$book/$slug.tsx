import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { findPage, adjacentPages, bookOf } from "#/lib/docs";
import DocPageContent from "#/components/DocPageContent";
import { ArrowLeft, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/docs/$book/$slug")({
  loader: ({ params }) => {
    const page = findPage(params.slug);
    if (!page) throw notFound();
    return { page, ...adjacentPages(params.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { page } = loaderData;
    const desc = `${page.title} — SAP reference documentation on bplean.`;
    return {
      meta: [
        { title: `${page.title} | SAP Reference — bplean` },
        { name: "description", content: desc },
        { property: "og:title", content: page.title },
        { property: "og:description", content: desc },
        { property: "og:url", content: `https://bplean.com/docs/${bookOf(page.slug)}/${page.slug}` },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: `https://bplean.com/docs/${bookOf(page.slug)}/${page.slug}` }],
    };
  },
  component: DocPage,
});

function DocPage() {
  const { page, prev, next } = Route.useLoaderData();

  return (
    <article className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
      <DocPageContent page={page} />

      {(prev || next) && (
        <nav className="mt-14 flex items-stretch gap-3 border-t border-[var(--line)] pt-8">
          {prev ? (
            <Link
              to="/docs/$book/$slug"
              params={{ book: bookOf(prev.slug), slug: prev.slug }}
              className="group flex flex-1 flex-col gap-1 rounded-2xl border border-[var(--line)] bg-[var(--chip-bg)] px-5 py-4 no-underline transition hover:border-[var(--brand-btn)] hover:brightness-[0.95] dark:hover:brightness-[1.08]"
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--sea-ink-soft)]">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </span>
              <span className="text-sm font-semibold text-[var(--sea-ink)]">
                {prev.title}
              </span>
            </Link>
          ) : (
            <div className="flex-1" />
          )}

          {next ? (
            <Link
              to="/docs/$book/$slug"
              params={{ book: bookOf(next.slug), slug: next.slug }}
              className="group flex flex-1 flex-col items-end gap-1 rounded-2xl border border-[var(--line)] bg-[var(--chip-bg)] px-5 py-4 no-underline transition hover:border-[var(--brand-btn)] hover:brightness-[0.95] dark:hover:brightness-[1.08]"
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--sea-ink-soft)]">
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-semibold text-[var(--sea-ink)]">
                {next.title}
              </span>
            </Link>
          ) : (
            <div className="flex-1" />
          )}
        </nav>
      )}
    </article>
  );
}

import { createFileRoute, notFound } from "@tanstack/react-router";
import { getTutorial } from "#/server/tutorials";
import MdxRenderer from "#/components/MdxRenderer";

export const Route = createFileRoute("/tutorials/$slug")({
  loader: async ({ params }) => {
    const tutorial = await getTutorial({ data: params.slug });
    if (!tutorial || !tutorial.published) throw notFound();
    return { tutorial };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { tutorial } = loaderData;
    return {
      meta: [
        { title: `${tutorial.title} — bplean` },
        {
          name: "description",
          content: tutorial.title,
        },
        { property: "og:title", content: `${tutorial.title} — bplean` },
        {
          property: "og:url",
          content: `https://bplean.com/tutorials/${tutorial.slug}`,
        },
        {
          property: "og:image",
          content: `https://bplean.com/api/og?title=${encodeURIComponent(tutorial.title)}`,
        },
      ],
      links: [
        {
          rel: "canonical",
          href: `https://bplean.com/tutorials/${tutorial.slug}`,
        },
      ],
    };
  },
  component: TutorialPage,
});

function TutorialPage() {
  const { tutorial } = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10">
          {tutorial.category && (
            <p className="island-kicker mb-2 capitalize">{tutorial.category}</p>
          )}
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
            {tutorial.title}
          </h1>
          <p className="mt-3 text-sm text-[var(--sea-ink-soft)]">
            {new Date(tutorial.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Content */}
        {tutorial.contentMdx ? (
          <MdxRenderer content={tutorial.contentMdx} />
        ) : (
          <p className="text-[var(--sea-ink-soft)]">
            This tutorial has no content yet.
          </p>
        )}

        {/* Back */}
        <div className="mt-14 border-t border-[var(--line)] pt-8">
          <a
            href="/tutorials"
            className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
          >
            ← All tutorials
          </a>
        </div>
      </div>
    </main>
  );
}

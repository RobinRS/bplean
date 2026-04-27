import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CalendarDays, Tag } from "lucide-react";
import { getBlogPost } from "#/server/blog";
import MdxRenderer from "#/components/MdxRenderer";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getBlogPost({ data: params.slug });
    if (!post || !post.published) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { post } = loaderData;
    return {
      meta: [
        { title: `${post.title} — bplean Blog` },
        { name: "description", content: post.excerpt ?? post.title },
        { property: "og:title", content: `${post.title} — bplean Blog` },
        { property: "og:description", content: post.excerpt ?? "" },
        { property: "og:url", content: `https://bplean.com/blog/${post.slug}` },
        {
          property: "og:image",
          content: post.coverImageUrl
            ? post.coverImageUrl
            : `https://bplean.com/api/og?title=${encodeURIComponent(post.title)}&desc=${encodeURIComponent(post.excerpt ?? "")}`,
        },
      ],
      links: [{ rel: "canonical", href: `https://bplean.com/blog/${post.slug}` }],
    };
  },
  component: BlogPost,
});

function BlogPost() {
  const { post } = Route.useLoaderData();

  return (
    <main className="page-wrap px-4 pb-20 pt-10">
      <div className="mx-auto max-w-3xl">
        {/* Cover */}
        {post.coverImageUrl && (
          <img
            src={post.coverImageUrl}
            alt={post.title}
            className="mb-8 h-64 w-full rounded-2xl object-cover sm:h-80"
          />
        )}

        {/* Header */}
        <div className="mb-10">
          {post.category && (
            <p className="island-kicker mb-2 capitalize">{post.category}</p>
          )}
          <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-3 text-base leading-relaxed text-[var(--sea-ink-soft)]">
              {post.excerpt}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-sm text-[var(--sea-ink-soft)]">
              <CalendarDays className="h-3.5 w-3.5" />
              {new Date(post.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            {post.tags && (post.tags as string[]).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {(post.tags as string[]).map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 rounded-full bg-[var(--chip-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--sea-ink-soft)]"
                  >
                    <Tag className="h-3 w-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="mb-10 h-px bg-[var(--line)]" />

        {/* Content */}
        {post.contentMdx ? (
          <MdxRenderer content={post.contentMdx} />
        ) : (
          <p className="text-[var(--sea-ink-soft)]">This article has no content yet.</p>
        )}

        {/* Back */}
        <div className="mt-14 border-t border-[var(--line)] pt-8">
          <Link
            to="/blog"
            className="text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
          >
            ← All articles
          </Link>
        </div>
      </div>
    </main>
  );
}

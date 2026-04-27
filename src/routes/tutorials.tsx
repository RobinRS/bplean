import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import VideoCard from "#/components/VideoCard";
import {
  getInitialVideos,
  getMoreVideos,
  YOUTUBE_CHANNELS,
  type YtVideo,
} from "#/server/youtube";
import { getPublishedTutorials } from "#/server/tutorials";

export const Route = createFileRoute("/tutorials")({
  loader: async () => {
    const [videos, articles] = await Promise.all([
      getInitialVideos(),
      getPublishedTutorials(),
    ]);
    return { videos, articles };
  },
  head: () => ({
    meta: [
      { title: "ABAP Video Tutorials — bplean" },
      {
        name: "description",
        content:
          "Watch free ABAP video tutorials curated from top YouTube channels. Learn SAP ABAP through hands-on video lessons.",
      },
      { property: "og:title", content: "ABAP Video Tutorials — bplean" },
      { property: "og:url", content: "https://bplean.com/tutorials" },
    ],
    links: [{ rel: "canonical", href: "https://bplean.com/tutorials" }],
  }),
  component: TutorialsPage,
});

function TutorialsPage() {
  const { videos: initialData, articles } = Route.useLoaderData();

  const [videos, setVideos] = useState<YtVideo[]>(initialData.videos);
  const [channelTokens, setChannelTokens] = useState(initialData.channelTokens);
  const [hasMore, setHasMore] = useState(initialData.hasMore);
  const [loading, setLoading] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);

    try {
      const page = await getMoreVideos({ data: { channelTokens } });
      setVideos((prev) => [...prev, ...page.videos]);
      setChannelTokens(page.channelTokens);
      setHasMore(page.hasMore);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [channelTokens, hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "300px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  const isEmpty = videos.length === 0;
  const noChannels = YOUTUBE_CHANNELS.length === 0;

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      {/* Header */}
      <div className="mb-8">
        <p className="island-kicker mb-1">Learn by reading & watching</p>
        <h1 className="display-title text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          ABAP Tutorials
        </h1>
        <p className="mt-2 text-[var(--sea-ink-soft)]">
          Written guides and curated video tutorials for the ABAP community.
        </p>
      </div>

      {/* Written articles */}
      {articles.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-base font-bold text-[var(--sea-ink)]">
            Written guides
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.id}
                to="/tutorials/$slug"
                params={{ slug: a.slug }}
                className="island-shell flex flex-col gap-2 rounded-2xl p-5 no-underline transition hover:shadow-md"
              >
                {a.category && (
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--lagoon-deep)]">
                    {a.category}
                  </span>
                )}
                <p className="text-sm font-semibold leading-snug text-[var(--sea-ink)]">
                  {a.title}
                </p>
                <p className="mt-auto text-[11px] text-[var(--sea-ink-soft)]">
                  {new Date(a.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Video section header */}
      <h2 className="mb-4 text-base font-bold text-[var(--sea-ink)]">
        Video tutorials
      </h2>

      {/* Channel pills */}
      {YOUTUBE_CHANNELS.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {YOUTUBE_CHANNELS.map((ch) => (
            <span
              key={ch.id}
              className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]"
            >
              {ch.name}
            </span>
          ))}
        </div>
      )}

      {/* Empty states */}
      {noChannels ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--sand)]">
            <svg className="h-7 w-7 text-[var(--lagoon-deep)]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.582 6.186A2.506 2.506 0 0 0 20.012 4.6C18.254 4 12 4 12 4s-6.254 0-8.012.6a2.506 2.506 0 0 0-1.57 1.586C2 8.012 2 12 2 12s0 3.988.418 5.814a2.506 2.506 0 0 0 1.57 1.586C5.746 20 12 20 12 20s6.254 0 8.012-.6a2.506 2.506 0 0 0 1.57-1.586C22 15.988 22 12 22 12s0-3.988-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
            </svg>
          </div>
          <p className="mb-1 font-semibold text-[var(--sea-ink)]">No channels configured yet</p>
          <p className="text-sm text-[var(--sea-ink-soft)]">
            Add YouTube channel IDs to{" "}
            <code className="text-xs">src/server/youtube.ts</code> to populate
            this gallery.
          </p>
        </div>
      ) : isEmpty && !loading ? (
        <div className="island-shell rounded-2xl px-8 py-14 text-center">
          <p className="text-[var(--sea-ink-soft)]">
            No videos found — check back soon!
          </p>
        </div>
      ) : (
        <>
          {/* Video grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video, i) => (
              <VideoCard
                key={video.videoId}
                video={video}
                animationDelay={Math.min(i, 11) * 50}
              />
            ))}

            {/* Skeleton cards while loading more */}
            {loading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="island-shell animate-pulse rounded-2xl overflow-hidden"
                >
                  <div className="bg-[var(--sand)] w-full" style={{ aspectRatio: "16/9" }} />
                  <div className="p-4 space-y-2">
                    <div className="h-3.5 rounded-full bg-[var(--sand)] w-full" />
                    <div className="h-3.5 rounded-full bg-[var(--sand)] w-3/4" />
                    <div className="h-3 rounded-full bg-[var(--sand)] w-1/2 mt-3" />
                  </div>
                </div>
              ))}
          </div>

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="mt-8 flex justify-center">
            {!hasMore && videos.length > 0 && (
              <p className="text-sm text-[var(--sea-ink-soft)] opacity-60">
                You've reached the end
              </p>
            )}
          </div>
        </>
      )}
    </main>
  );
}

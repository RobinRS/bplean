import type { YtVideo } from "#/server/youtube";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface Props {
  video: YtVideo;
  animationDelay?: number;
}

export default function VideoCard({ video, animationDelay = 0 }: Props) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${video.videoId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="island-shell rise-in group flex flex-col overflow-hidden rounded-2xl no-underline transition hover:-translate-y-0.5"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      {/* Thumbnail */}
      <div className="relative w-full overflow-hidden bg-[var(--sand)]" style={{ aspectRatio: "16/9" }}>
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg className="h-10 w-10 opacity-20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
            </svg>
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="rounded-full bg-black/60 p-3 backdrop-blur-sm">
            <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-1.5 line-clamp-2 text-sm font-semibold leading-snug text-[var(--sea-ink)] group-hover:text-[var(--lagoon-deep)]">
          {video.title}
        </h3>
        <p className="line-clamp-2 text-xs text-[var(--sea-ink-soft)]">
          {video.description}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-xs font-medium text-[var(--lagoon-deep)]">
            {video.channelTitle}
          </span>
          <span className="text-[11px] text-[var(--sea-ink-soft)] opacity-70">
            {formatDate(video.publishedAt)}
          </span>
        </div>
      </div>
    </a>
  );
}

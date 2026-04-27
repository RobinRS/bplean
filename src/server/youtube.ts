import { createServerFn } from "@tanstack/react-start";

// Add your YouTube channel IDs and names here
export const YOUTUBE_CHANNELS: { id: string; name: string }[] = [
  // { id: "UCxxxxxx", name: "Channel Name" },
  { id: "UCNfmelKDrvRmjYwSi9yvrMg", name: "SAP Developers" },
];

const PAGE_SIZE = 12;

export interface YtVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  channelId: string;
  channelTitle: string;
  publishedAt: string;
}

export interface YtVideoPage {
  videos: YtVideo[];
  channelTokens: Record<string, string | null>;
  hasMore: boolean;
}

async function fetchChannelPage(
  channelId: string,
  pageToken: string | null,
  maxResults: number,
): Promise<{ videos: YtVideo[]; nextToken: string | null }> {
  const apiKey = process.env.YOUTUBE_API_KEY ?? "";
  if (!apiKey) return { videos: [], nextToken: null };

  const params = new URLSearchParams({
    part: "snippet",
    channelId,
    type: "video",
    order: "date",
    maxResults: String(maxResults),
    key: apiKey,
  });
  if (pageToken) params.set("pageToken", pageToken);

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params}`,
  );
  if (!res.ok) {
    console.error(`YouTube API error: ${res.status} ${await res.text()}`);
    return { videos: [], nextToken: null };
  }

  const json = await res.json();
  const videos: YtVideo[] = (json.items ?? [])
    .filter((item: any) => item.id?.videoId)
    .map((item: any) => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description ?? "",
      thumbnail:
        item.snippet.thumbnails?.medium?.url ??
        item.snippet.thumbnails?.default?.url ??
        "",
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
    }));

  return { videos, nextToken: json.nextPageToken ?? null };
}

export const getInitialVideos = createServerFn({ method: "GET" }).handler(
  async (): Promise<YtVideoPage> => {
    if (!process.env.YOUTUBE_API_KEY || YOUTUBE_CHANNELS.length === 0) {
      return { videos: [], channelTokens: {}, hasMore: false };
    }

    const perChannel = Math.max(1, Math.ceil(PAGE_SIZE / YOUTUBE_CHANNELS.length));
    const results = await Promise.all(
      YOUTUBE_CHANNELS.map((ch) => fetchChannelPage(ch.id, null, perChannel)),
    );

    const channelTokens: Record<string, string | null> = {};
    YOUTUBE_CHANNELS.forEach((ch, i) => {
      channelTokens[ch.id] = results[i].nextToken;
    });

    const videos = results
      .flatMap((r) => r.videos)
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      )
      .slice(0, PAGE_SIZE);

    const hasMore = Object.values(channelTokens).some((t) => t !== null);
    return { videos, channelTokens, hasMore };
  },
);

export const getMoreVideos = createServerFn({ method: "POST" })
  .inputValidator(
    (input: { channelTokens: Record<string, string | null> }) => input,
  )
  .handler(async ({ data }): Promise<YtVideoPage> => {
    if (!process.env.YOUTUBE_API_KEY || YOUTUBE_CHANNELS.length === 0) {
      return { videos: [], channelTokens: {}, hasMore: false };
    }

    const { channelTokens } = data;
    const activeChannels = YOUTUBE_CHANNELS.filter(
      (ch) => channelTokens[ch.id] !== null,
    );

    if (activeChannels.length === 0) {
      return { videos: [], channelTokens, hasMore: false };
    }

    const perChannel = Math.max(1, Math.ceil(PAGE_SIZE / activeChannels.length));
    const results = await Promise.all(
      activeChannels.map((ch) =>
        fetchChannelPage(ch.id, channelTokens[ch.id] ?? null, perChannel),
      ),
    );

    const newTokens: Record<string, string | null> = { ...channelTokens };
    activeChannels.forEach((ch, i) => {
      newTokens[ch.id] = results[i].nextToken;
    });

    const videos = results
      .flatMap((r) => r.videos)
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      )
      .slice(0, PAGE_SIZE);

    const hasMore = Object.values(newTokens).some((t) => t !== null);
    return { videos, channelTokens: newTokens, hasMore };
  });

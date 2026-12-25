export type VideoProvider = 'youtube' | 'vimeo' | 'other';

export interface ParsedVideo {
  provider: VideoProvider;
  /** Stable video id for YouTube / Vimeo, when available. */
  id: string | null;
  /** Privacy-friendly embed URL, or null when the link cannot be embedded. */
  embedUrl: string | null;
  /** Original URL, normalised. */
  url: string;
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;

/**
 * Parse a YouTube or Vimeo URL into an embeddable player URL.
 * Supports youtube.com/watch?v=, youtu.be/, youtube.com/embed/, /shorts/ and vimeo.com/<id>.
 */
export function parseVideoUrl(rawUrl: string): ParsedVideo {
  const fallback: ParsedVideo = { provider: 'other', id: null, embedUrl: null, url: rawUrl };
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return fallback;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return fallback;

  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);

  // YouTube
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    let id: string | null = null;
    if (segments[0] === 'watch') id = url.searchParams.get('v');
    else if (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') id = segments[1] ?? null;
    if (id && YT_ID.test(id)) {
      return {
        provider: 'youtube',
        id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
        url: `https://www.youtube.com/watch?v=${id}`,
      };
    }
    return fallback;
  }
  if (host === 'youtu.be') {
    const id = segments[0] ?? null;
    if (id && YT_ID.test(id)) {
      return {
        provider: 'youtube',
        id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
        url: `https://www.youtube.com/watch?v=${id}`,
      };
    }
    return fallback;
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const candidate = segments.find((segment) => VIMEO_ID.test(segment));
    if (candidate) {
      return {
        provider: 'vimeo',
        id: candidate,
        embedUrl: `https://player.vimeo.com/video/${candidate}`,
        url: `https://vimeo.com/${candidate}`,
      };
    }
    return fallback;
  }

  return fallback;
}

/** True when the URL points to an embeddable YouTube or Vimeo video. */
export function isEmbeddableVideoUrl(rawUrl: string): boolean {
  return parseVideoUrl(rawUrl).embedUrl !== null;
}

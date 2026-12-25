import { describe, expect, it } from 'vitest';
import { isEmbeddableVideoUrl, parseVideoUrl } from './video';

const YT_ID = 'dQw4w9WgXcQ';
const YT_EMBED = `https://www.youtube-nocookie.com/embed/${YT_ID}?rel=0&modestbranding=1`;
const YT_WATCH = `https://www.youtube.com/watch?v=${YT_ID}`;

describe('parseVideoUrl — YouTube', () => {
  it.each([
    [`https://www.youtube.com/watch?v=${YT_ID}`, YT_WATCH],
    [`https://youtube.com/watch?v=${YT_ID}&t=42s`, YT_WATCH],
    [`https://m.youtube.com/watch?v=${YT_ID}`, YT_WATCH],
    [`https://music.youtube.com/watch?v=${YT_ID}`, YT_WATCH],
    [`https://youtu.be/${YT_ID}?si=abc`, YT_WATCH],
    [`https://www.youtube.com/embed/${YT_ID}`, YT_WATCH],
    [`https://www.youtube-nocookie.com/embed/${YT_ID}`, YT_WATCH],
    [`https://www.youtube.com/shorts/${YT_ID}`, YT_WATCH],
    [`https://www.youtube.com/live/${YT_ID}`, YT_WATCH],
  ])('parses %s', (input, canonicalUrl) => {
    const parsed = parseVideoUrl(input);
    expect(parsed.provider).toBe('youtube');
    expect(parsed.id).toBe(YT_ID);
    expect(parsed.embedUrl).toBe(YT_EMBED);
    expect(parsed.url).toBe(canonicalUrl);
  });

  it('rejects malformed or missing YouTube ids', () => {
    expect(parseVideoUrl('https://www.youtube.com/watch?v=short').embedUrl).toBeNull();
    expect(parseVideoUrl('https://www.youtube.com/watch').provider).toBe('other');
    expect(parseVideoUrl('https://youtu.be/').embedUrl).toBeNull();
  });
});

describe('parseVideoUrl — Vimeo', () => {
  it.each(['https://vimeo.com/76979871', 'https://player.vimeo.com/video/76979871', 'https://vimeo.com/channels/staffpicks/76979871'])(
    'parses %s',
    (input) => {
      const parsed = parseVideoUrl(input);
      expect(parsed.provider).toBe('vimeo');
      expect(parsed.id).toBe('76979871');
      expect(parsed.embedUrl).toBe('https://player.vimeo.com/video/76979871');
      expect(parsed.url).toBe('https://vimeo.com/76979871');
    },
  );

  it('rejects non-numeric Vimeo ids', () => {
    const parsed = parseVideoUrl('https://vimeo.com/channels/staffpicks');
    expect(parsed.provider).toBe('other');
    expect(parsed.embedUrl).toBeNull();
  });
});

describe('parseVideoUrl — unsupported input', () => {
  it.each(['not a url', 'javascript:alert(1)', 'https://example.com/video', 'ftp://youtube.com/watch?v=dQw4w9WgXcQ'])(
    'returns an unsupported fallback for %j',
    (input) => {
      const parsed = parseVideoUrl(input);
      expect(parsed.provider).toBe('other');
      expect(parsed.id).toBeNull();
      expect(parsed.embedUrl).toBeNull();
      expect(parsed.url).toBe(input);
    },
  );

  it('trims whitespace before parsing', () => {
    expect(parseVideoUrl(`  https://youtu.be/${YT_ID}  `).id).toBe(YT_ID);
  });
});

describe('isEmbeddableVideoUrl', () => {
  it('returns true for supported providers and false otherwise', () => {
    expect(isEmbeddableVideoUrl(`https://youtu.be/${YT_ID}`)).toBe(true);
    expect(isEmbeddableVideoUrl('https://vimeo.com/76979871')).toBe(true);
    expect(isEmbeddableVideoUrl('https://example.com/clip')).toBe(false);
    expect(isEmbeddableVideoUrl('')).toBe(false);
  });
});

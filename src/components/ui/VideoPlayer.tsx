import { useEffect, useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import { parseVideoUrl } from '@/lib/video';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { FoodArtwork, type ArtworkVariant } from '@/components/FoodArtwork';

export interface VideoPlayerProps {
  url: string;
  title: string;
  credit?: string;
  artwork?: ArtworkVariant;
  /** Start with the iframe loaded (used inside the video modal). */
  autoLoad?: boolean;
  className?: string;
}

/**
 * Privacy-conscious video embed: shows editorial artwork with a play button
 * first and only loads the YouTube/Vimeo iframe after an explicit click.
 */
export function VideoPlayer({ url, title, credit, artwork = 'generic', autoLoad = false, className }: VideoPlayerProps) {
  const { t } = useLocale();
  const parsed = parseVideoUrl(url);
  const [playing, setPlaying] = useState(autoLoad);

  useEffect(() => {
    setPlaying(autoLoad);
  }, [autoLoad, url]);

  if (!parsed.embedUrl) {
    return (
      <div className={cn('flex aspect-video w-full flex-col items-center justify-center gap-3 border border-line bg-ivory-200 p-6 text-center', className)}>
        <p className="text-sm text-ink-muted">{t('videos.externalNote')}</p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-burgundy hover:underline">
          {t('videos.openOnYouTube')} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (playing) {
    return (
      <div className={cn('relative aspect-video w-full overflow-hidden bg-ink', className)}>
        <iframe
          src={parsed.embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className={cn('group relative block aspect-video w-full overflow-hidden text-left', className)}
      aria-label={`${t('videos.watch')}: ${title}`}
    >
      <div className="absolute inset-0 transition-transform duration-700 ease-editorial group-hover:scale-[1.03]">
        <FoodArtwork variant={artwork} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" aria-hidden="true" />
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivory text-ink shadow-lift transition-transform duration-300 ease-editorial group-hover:scale-110">
        <Play className="ml-0.5 h-6 w-6 fill-burgundy text-burgundy" aria-hidden="true" />
      </span>
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-ivory-50 sm:p-5">
        <span className="min-w-0">
          <span className="block text-[11px] font-semibold uppercase tracking-editorial text-ivory-300">{t('videos.watch')}</span>
          <span className="mt-1 line-clamp-2 block font-display text-lg font-semibold leading-snug sm:text-xl">{title}</span>
        </span>
        {credit ? <span className="hidden shrink-0 text-xs text-ivory-200 sm:block">{t('videos.by', { credit })}</span> : null}
      </span>
    </button>
  );
}

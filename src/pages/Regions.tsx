import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Region } from '@/types';
import { listRegions } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { artworkForRegionSlug } from '@/components/FoodArtwork';
import { Container, Ornament } from '@/components/ui/Section';
import { Badge } from '@/components/ui/Badge';
import { ErrorState, Skeleton, SmartImage } from '@/components/ui/Feedback';

export default function RegionsPage() {
  const { t, L } = useLocale();
  const [regions, setRegions] = useState<Region[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useSeo({ title: t('regions.title'), description: t('regions.subtitle') });

  useEffect(() => {
    let active = true;
    setError(null);
    listRegions()
      .then((list) => {
        if (active) setRegions(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <div>
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-12 text-center sm:py-16">
          <p className="kicker">{t('regions.kicker')}</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-[36px] leading-[1.08] sm:text-[52px]">{t('regions.title')}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-muted">{t('regions.subtitle')}</p>
          <Ornament className="mx-auto mt-8 max-w-[180px]" />
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        {error ? (
          <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : !regions ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-sm border border-line bg-paper">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="space-y-3 p-6">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {regions.map((region, index) => {
                const featured = index === 0;
                const hasRecipes = (region.recipeCount ?? 0) > 0;
                return (
                  <Link
                    key={region.id}
                    to={`/regions/${region.slug}`}
                    className={cn(
                      'group relative flex flex-col overflow-hidden rounded-sm border border-line bg-paper transition-all duration-300 ease-editorial hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card',
                      featured && 'md:col-span-2 md:flex-row',
                    )}
                  >
                    <div className={cn('relative aspect-[16/10] overflow-hidden', featured && 'md:aspect-auto md:w-1/2')}>
                      <div className="absolute inset-0 transition-transform duration-700 ease-editorial group-hover:scale-[1.04]">
                        <SmartImage
                          src={region.imageUrl}
                          alt={L(region.name)}
                          variant={artworkForRegionSlug(region.slug)}
                          className="h-full w-full"
                        />
                      </div>
                      <span className="absolute left-4 top-4">
                        <Badge tone={hasRecipes ? 'ink' : 'neutral'} className={hasRecipes ? '' : 'bg-ivory-50/95'}>
                          {hasRecipes
                            ? region.recipeCount === 1
                              ? t('regions.recipesCountOne')
                              : t('regions.recipesCount', { count: region.recipeCount ?? 0 })
                            : t('regions.recipesCountZero')}
                        </Badge>
                      </span>
                    </div>
                    <div className={cn('flex flex-1 flex-col p-6', featured && 'md:justify-center md:p-8')}>
                      <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        {String(index + 1).padStart(2, '0')}
                      </p>
                      <h2 className={cn('mt-2 font-display text-[28px] leading-tight transition-colors group-hover:text-burgundy', featured && 'md:text-[36px]')}>
                        {L(region.name)}
                      </h2>
                      <p className="mt-1 text-[13.5px] font-medium italic text-burgundy">{L(region.tagline)}</p>
                      <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink-muted">{L(region.description)}</p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink transition-colors group-hover:text-burgundy">
                        {t('regions.explore')}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
            <p className="mt-10 border-t border-line pt-6 text-[13px] leading-relaxed text-ink-muted">{t('regions.sampleNote')}</p>
          </>
        )}
      </Container>
    </div>
  );
}

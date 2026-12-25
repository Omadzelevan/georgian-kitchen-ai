import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Play } from 'lucide-react';
import type { Recipe } from '@/types';
import { queryRecipes } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { getCategoryBySlug } from '@/data/categories';
import { getRegionBySlug } from '@/data/regions';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { FoodArtwork, artworkForRecipeSlug } from '@/components/FoodArtwork';
import { Container } from '@/components/ui/Section';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Modal } from '@/components/ui/Modal';
import { VideoPlayer } from '@/components/ui/VideoPlayer';

export default function VideosPage() {
  const { t, L, duration } = useLocale();
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [active, setActive] = useState<Recipe | null>(null);

  useSeo({ title: t('videos.title'), description: t('videos.subtitle') });

  useEffect(() => {
    let activeRequest = true;
    setError(null);
    queryRecipes({ hasVideo: true, sort: 'popular' }, { pageSize: 60 })
      .then((result) => {
        if (activeRequest) setRecipes(result.items);
      })
      .catch((err: unknown) => {
        if (activeRequest) setError(err);
      });
    return () => {
      activeRequest = false;
    };
  }, [reloadKey]);

  const featured = useMemo(() => recipes?.[0] ?? null, [recipes]);
  const rest = useMemo(() => recipes?.slice(1) ?? [], [recipes]);

  const openVideo = (recipe: Recipe) => setActive(recipe);

  return (
    <div>
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-12 sm:py-16">
          <p className="kicker">{t('videos.kicker')}</p>
          <h1 className="mt-3 max-w-2xl text-[38px] leading-[1.05] sm:text-[52px]">{t('videos.title')}</h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-muted">{t('videos.subtitle')}</p>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        {error ? (
          <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : !recipes ? (
          <div className="grid gap-8 lg:grid-cols-12" aria-busy="true">
            <Skeleton className="aspect-video w-full lg:col-span-7" />
            <div className="space-y-4 lg:col-span-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        ) : recipes.length === 0 ? (
          <EmptyState artwork="generic" title={t('videos.noVideoTitle')} body={t('videos.noVideoBody')} />
        ) : (
          <>
            {/* Featured video */}
            {featured ? (
              <article className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="overflow-hidden rounded-sm border border-line bg-paper">
                    <VideoPlayer
                      url={featured.video?.url ?? ''}
                      title={L(featured.video?.title) || L(featured.title)}
                      credit={featured.video?.credit}
                      artwork={artworkForRecipeSlug(featured.slug)}
                    />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <Badge tone="burgundy">{t('videos.featured')}</Badge>
                  <h2 className="mt-4 text-[32px] leading-[1.1] sm:text-[38px]">
                    {L(featured.video?.title) || L(featured.title)}
                  </h2>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">{L(featured.summary)}</p>
                  <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-ink-muted">{t('videos.onRecipe')}</dt>
                      <dd className="mt-1 font-medium text-ink">
                        <Link to={`/recipes/${featured.slug}`} className="underline-offset-4 hover:text-burgundy hover:underline">
                          {L(featured.title)}
                        </Link>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-ink-muted">{t('recipe.total')}</dt>
                      <dd className="mt-1 font-medium text-ink">{duration(featured.prepMinutes + featured.cookMinutes)}</dd>
                    </div>
                  </dl>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink to={`/recipes/${featured.slug}`}>
                      {t('videos.onRecipe')}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                    {featured.video?.credit ? (
                      <span className="inline-flex items-center text-[13px] text-ink-muted">{t('videos.by', { credit: featured.video.credit })}</span>
                    ) : null}
                  </div>
                </div>
              </article>
            ) : null}

            {/* Grid of remaining videos */}
            {rest.length > 0 ? (
              <div className="mt-16 border-t border-line pt-12">
                <div className="flex items-end justify-between gap-4">
                  <h2 className="text-[28px] leading-tight">{t('videos.title')}</h2>
                  <p className="text-[13px] text-ink-muted">{t('videos.count', { count: recipes.length })}</p>
                </div>
                <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((recipe) => {
                    const category = getCategoryBySlug(recipe.categorySlug);
                    const region = getRegionBySlug(recipe.regionSlug);
                    return (
                      <article key={recipe.id} className="group flex flex-col">
                        <button
                          type="button"
                          onClick={() => openVideo(recipe)}
                          className="relative block aspect-video w-full overflow-hidden rounded-sm border border-line bg-ivory-200 text-left"
                          aria-label={`${t('videos.watch')}: ${L(recipe.video?.title) || L(recipe.title)}`}
                        >
                          <div className="absolute inset-0 transition-transform duration-700 ease-editorial group-hover:scale-[1.04]">
                            <FoodArtwork variant={artworkForRecipeSlug(recipe.slug)} title={L(recipe.video?.title) || L(recipe.title)} />
                          </div>
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory-50/95 text-burgundy shadow-lift transition-transform duration-300 group-hover:scale-110">
                              <Play className="ml-0.5 h-5 w-5 fill-current" />
                            </span>
                          </span>
                        </button>
                        <div className="mt-4">
                          <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium uppercase tracking-[0.08em] text-burgundy">
                            {category ? <span>{L(category.name)}</span> : null}
                            {region ? (
                              <>
                                <span className="text-ink-faint" aria-hidden="true">·</span>
                                <span className="text-ink-muted">{L(region.name)}</span>
                              </>
                            ) : null}
                          </p>
                          <h3 className="mt-1.5 font-display text-[22px] leading-snug">
                            <button type="button" onClick={() => openVideo(recipe)} className="text-left transition-colors hover:text-burgundy">
                              {L(recipe.video?.title) || L(recipe.title)}
                            </button>
                          </h3>
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-muted">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {duration(recipe.prepMinutes + recipe.cookMinutes)}
                            </span>
                            {recipe.video?.credit ? <span>{t('videos.by', { credit: recipe.video.credit })}</span> : null}
                          </p>
                          <Link
                            to={`/recipes/${recipe.slug}`}
                            className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink transition-colors hover:text-burgundy"
                          >
                            {L(recipe.title)}
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </>
        )}
      </Container>

      <Modal
        open={active !== null}
        onClose={() => setActive(null)}
        title={active ? L(active.video?.title) || L(active.title) : ''}
        size="lg"
      >
        {active ? (
          <div>
            <div className="overflow-hidden rounded-sm border border-line bg-ink">
              <VideoPlayer
                url={active.video?.url ?? ''}
                title={L(active.video?.title) || L(active.title)}
                credit={active.video?.credit}
                artwork={artworkForRecipeSlug(active.slug)}
                autoLoad
              />
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[13px] text-ink-muted">{t('videos.onRecipe')}</p>
                <Link
                  to={`/recipes/${active.slug}`}
                  onClick={() => setActive(null)}
                  className="font-display text-[20px] font-semibold text-ink underline-offset-4 hover:text-burgundy hover:underline"
                >
                  {L(active.title)}
                </Link>
              </div>
              <ButtonLink to={`/recipes/${active.slug}`} variant="outline" size="sm" onClick={() => setActive(null)}>
                {t('ai.openRecipe')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            </div>
            {active.video?.credit ? <p className="mt-3 text-[12.5px] text-ink-muted">{t('recipe.videoCredit', { credit: active.video.credit })}</p> : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

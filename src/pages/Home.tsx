import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, ChefHat, Clock, ImagePlus, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { Recipe, Region } from '@/types';
import { queryRecipes } from '@/lib/api/catalog';
import { listRegions as fetchRegions } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { currentSeason, cn } from '@/lib/utils';
import { getCategoryBySlug } from '@/data/categories';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useFavorites } from '@/hooks/useFavorites';
import { FoodArtwork, artworkForRecipeSlug, artworkForRegionSlug } from '@/components/FoodArtwork';
import { Container, SectionHeading } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, ErrorState, RecipeCardSkeleton, Skeleton, SmartImage } from '@/components/ui/Feedback';
import { VideoPlayer } from '@/components/ui/VideoPlayer';
import { RecipeCard } from '@/components/recipe/RecipeCard';

interface HomeData {
  popular: Recipe[];
  regions: Region[];
  videos: Recipe[];
  seasonal: Recipe[];
  recent: Recipe[];
}

const QUICK_SEARCHES = [
  { key: 'home.searchChipKhinkali', q: 'Khinkali' },
  { key: 'home.searchChipKhachapuri', q: 'Khachapuri' },
  { key: 'home.searchChipLobio', q: 'Lobio' },
  { key: 'home.searchChipDessert', q: 'Churchkhela' },
] as const;

export default function HomePage() {
  const { t, L } = useLocale();
  const navigate = useNavigate();
  const { favoriteIds, toggle } = useFavorites();
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState('');
  const season = useMemo(() => currentSeason(), []);

  useSeo({
    title: t('brand.tagline'),
    description: t('brand.description'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Georgian Kitchen AI',
      description: t('brand.description'),
      inLanguage: ['ka', 'en'],
    },
  });

  useEffect(() => {
    let active = true;
    setError(null);
    Promise.all([
      queryRecipes({ sort: 'popular' }, { pageSize: 4 }),
      fetchRegions(),
      queryRecipes({ hasVideo: true, sort: 'popular' }, { pageSize: 3 }),
      queryRecipes({ season, sort: 'popular' }, { pageSize: 3 }),
      queryRecipes({ sort: 'newest' }, { pageSize: 4 }),
    ])
      .then(([popular, regions, videos, seasonal, recent]) => {
        if (!active) return;
        setData({
          popular: popular.items,
          regions,
          videos: videos.items,
          seasonal: seasonal.items,
          recent: recent.items,
        });
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [season, reloadKey]);

  const submitSearch = (value: string) => {
    const clean = value.trim();
    navigate(clean ? `/recipes?q=${encodeURIComponent(clean)}` : '/recipes');
  };

  const loading = !data && !error;
  const regionsWithRecipes = data?.regions.filter((region) => (region.recipeCount ?? 0) > 0) ?? [];
  const regionShelf = regionsWithRecipes.length > 0 ? regionsWithRecipes.slice(0, 6) : (data?.regions.slice(0, 6) ?? []);

  return (
    <>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative overflow-hidden border-b border-line bg-ivory">
        <Container className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
          <div className="lg:col-span-6 xl:col-span-6">
            <p className="kicker animate-fade-up">{t('home.heroKicker')}</p>
            <h1 className="mt-5 font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.015em] text-ink sm:text-[62px] lg:text-[68px]">
              <span className="block animate-fade-up">{t('home.heroTitleLine1')}</span>
              <span className="block animate-fade-up italic text-burgundy [animation-delay:80ms]">{t('home.heroTitleLine2')}</span>
            </h1>
            <p className="mt-6 max-w-xl animate-fade-up text-[16.5px] leading-relaxed text-ink-soft [animation-delay:140ms]">{t('home.heroLede')}</p>

            <div className="mt-8 flex animate-fade-up flex-col gap-3 [animation-delay:200ms] sm:flex-row">
              <ButtonLink to="/recipes" size="lg">
                {t('home.heroPrimary')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/ai-chef" variant="outline" size="lg">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {t('home.heroSecondary')}
              </ButtonLink>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                { value: '10', label: t('home.statsRecipes') },
                { value: String(data?.regions.length ?? 9), label: t('home.statsRegions') },
                { value: '2', label: t('home.statsLanguages') },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-display text-[34px] font-semibold leading-none text-ink">{stat.value}</dd>
                  <dd className="mt-1.5 text-[12px] uppercase tracking-[0.08em] text-ink-muted">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative ml-auto aspect-[5/4] w-full max-w-[600px] overflow-hidden rounded-sm border border-line bg-paper shadow-card">
              <FoodArtwork variant="khinkali" title={t('home.heroCaption')} />
            </div>
            <div className="absolute -bottom-8 left-0 hidden w-[42%] overflow-hidden rounded-sm border-4 border-ivory bg-paper shadow-lift sm:block lg:-left-6">
              <div className="aspect-[4/3]">
                <FoodArtwork variant="khachapuri-round" title={t('home.heroCaption')} />
              </div>
            </div>
            <div className="absolute right-4 top-4 rounded-xs border border-line bg-ivory-50/95 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-ink-soft backdrop-blur-sm">
              {t('recipe.sampleBadge')}
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------ Search ------------------------------ */}
      <section className="relative z-10 -mt-0 border-b border-line bg-ivory-200/50 py-10 sm:py-12" aria-labelledby="home-search-title">
        <Container>
          <div className="mx-auto max-w-3xl rounded-sm border border-line bg-paper px-5 py-7 shadow-card sm:px-9 sm:py-8">
            <h2 id="home-search-title" className="text-center font-display text-[26px] leading-tight sm:text-[30px]">
              {t('home.searchTitle')}
            </h2>
            <form
              className="mt-5 flex flex-col gap-2.5 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                submitSearch(query);
              }}
              role="search"
            >
              <label htmlFor="home-search" className="sr-only">
                {t('home.searchPlaceholder')}
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
                <input
                  id="home-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('home.searchPlaceholder')}
                  className="field-input h-12 pl-10"
                  autoComplete="off"
                />
              </div>
              <Button type="submit" size="lg" className="sm:px-7">
                {t('home.searchButton')}
              </Button>
            </form>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px] text-ink-muted">
              <span>{t('home.searchTry')}</span>
              {QUICK_SEARCHES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => submitSearch(item.q)}
                  className="rounded-full border border-line-strong bg-ivory-50 px-3 py-1 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-burgundy hover:text-burgundy"
                >
                  {t(item.key)}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {error ? (
        <Container className="py-16">
          <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
        </Container>
      ) : null}

      {/* ------------------------------ AI promo --------------------------- */}
      <section className="py-16 sm:py-20" aria-labelledby="home-ai-title">
        <Container>
          <div className="grid overflow-hidden rounded-sm border border-line bg-ink text-ivory-100 lg:grid-cols-12">
            <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-12 lg:py-14">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-[#E3B98F]">{t('home.aiKicker')}</p>
              <h2 id="home-ai-title" className="mt-4 max-w-lg font-display text-[34px] leading-[1.1] text-ivory-50 sm:text-[42px]">
                {t('home.aiTitle')}
              </h2>
              <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-ivory-300">{t('home.aiBody')}</p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="border-t border-ivory-50/20 pt-4">
                  <p className="flex items-center gap-2 font-display text-[21px] font-semibold text-ivory-50">
                    <UtensilsCrossed className="h-4 w-4 text-[#E3B98F]" aria-hidden="true" />
                    {t('home.aiModeATitle')}
                  </p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ivory-300">{t('home.aiModeADesc')}</p>
                </div>
                <div className="border-t border-ivory-50/20 pt-4">
                  <p className="flex items-center gap-2 font-display text-[21px] font-semibold text-ivory-50">
                    <ChefHat className="h-4 w-4 text-[#E3B98F]" aria-hidden="true" />
                    {t('home.aiModeBTitle')}
                  </p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ivory-300">{t('home.aiModeBDesc')}</p>
                </div>
              </div>

              <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Link
                  to="/ai-chef"
                  className="inline-flex h-12 items-center gap-2 rounded-sm bg-ivory-50 px-6 text-[15px] font-medium text-ink transition-colors hover:bg-ivory-200"
                >
                  {t('home.aiModeCta')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <p className="max-w-xs text-[12.5px] leading-snug text-ivory-300">{t('home.aiNote')}</p>
              </div>
            </div>
            <div className="relative min-h-[240px] lg:col-span-5">
              <div className="absolute inset-0">
                <FoodArtwork variant="ai" title={t('home.aiKicker')} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ----------------------------- Popular ----------------------------- */}
      <section className="border-t border-line bg-ivory py-16 sm:py-20" aria-labelledby="home-popular-title">
        <Container>
          <SectionHeading
            kicker={t('home.popularKicker')}
            title={<span id="home-popular-title">{t('home.popularTitle')}</span>}
            subtitle={t('home.popularSubtitle')}
            action={
              <ButtonLink to="/recipes" variant="outline" size="sm">
                {t('common.viewAll')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 4 }).map((_, index) => <RecipeCardSkeleton key={index} />)
              : data?.popular.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    favorite={favoriteIds.has(recipe.id)}
                    onToggleFavorite={() => void toggle(recipe.id)}
                  />
                ))}
          </div>
        </Container>
      </section>

      {/* ----------------------------- Regions ----------------------------- */}
      <section className="border-t border-line bg-ivory-200/50 py-16 sm:py-20" aria-labelledby="home-regions-title">
        <Container>
          <SectionHeading
            kicker={t('home.regionsKicker')}
            title={<span id="home-regions-title">{t('home.regionsTitle')}</span>}
            subtitle={t('home.regionsSubtitle')}
            action={
              <ButtonLink to="/regions" variant="outline" size="sm">
                {t('home.regionsCta')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-sm border border-line bg-paper">
                    <Skeleton className="aspect-[16/9] w-full rounded-none" />
                    <div className="space-y-2.5 p-5">
                      <Skeleton className="h-5 w-1/2" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))
              : regionShelf.map((region) => (
                  <Link
                    key={region.id}
                    to={`/regions/${region.slug}`}
                    className="group relative flex flex-col overflow-hidden rounded-sm border border-line bg-paper transition-all duration-300 ease-editorial hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <div className="absolute inset-0 transition-transform duration-700 ease-editorial group-hover:scale-[1.04]">
                        <SmartImage src={region.imageUrl} alt={L(region.name)} variant={artworkForRegionSlug(region.slug)} className="h-full w-full" />
                      </div>
                      <span className="absolute left-4 top-4">
                        <Badge tone="neutral" className="bg-ivory-50/95">
                          {region.recipeCount
                            ? t('regions.recipesCount', { count: region.recipeCount })
                            : t('regions.recipesCountZero')}
                        </Badge>
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-[25px] leading-tight transition-colors group-hover:text-burgundy">{L(region.name)}</h3>
                      <p className="mt-1 text-[13px] font-medium italic text-burgundy">{L(region.tagline)}</p>
                      <p className="mt-2.5 line-clamp-2 text-[14px] leading-relaxed text-ink-muted">{L(region.description)}</p>
                    </div>
                  </Link>
                ))}
          </div>
        </Container>
      </section>

      {/* ------------------------------ Videos ----------------------------- */}
      <section className="border-t border-line bg-ivory py-16 sm:py-20" aria-labelledby="home-videos-title">
        <Container>
          <SectionHeading
            kicker={t('home.videosKicker')}
            title={<span id="home-videos-title">{t('home.videosTitle')}</span>}
            subtitle={t('home.videosSubtitle')}
            action={
              <ButtonLink to="/videos" variant="outline" size="sm">
                {t('home.videosCta')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
          />
          {loading ? (
            <div className="mt-9 grid gap-6 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="aspect-video w-full" />
              ))}
            </div>
          ) : data && data.videos.length > 0 ? (
            <div className="mt-9 grid gap-7 lg:grid-cols-3">
              {data.videos.map((recipe) => (
                <article key={recipe.id} className="flex flex-col">
                  <div className="overflow-hidden rounded-sm border border-line bg-paper">
                    <VideoPlayer
                      url={recipe.video?.url ?? ''}
                      title={L(recipe.video?.title) || L(recipe.title)}
                      credit={recipe.video?.credit}
                      artwork={artworkForRecipeSlug(recipe.slug)}
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-burgundy">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    {getCategoryBySlug(recipe.categorySlug) ? L(getCategoryBySlug(recipe.categorySlug)?.name) : recipe.categorySlug}
                    <span className="text-ink-faint">·</span>
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {recipe.prepMinutes + recipe.cookMinutes} {t('common.minutes')}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[24px] leading-tight">
                    <Link to={`/recipes/${recipe.slug}`} className="transition-colors hover:text-burgundy">
                      {L(recipe.title)}
                    </Link>
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-ink-muted">{L(recipe.summary)}</p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-9" title={t('videos.noVideoTitle')} body={t('videos.noVideoBody')} artwork="generic" />
          )}
        </Container>
      </section>

      {/* ----------------------------- Seasonal ---------------------------- */}
      <section className="border-t border-line bg-ivory-200/50 py-16 sm:py-20" aria-labelledby="home-seasonal-title">
        <Container>
          <SectionHeading
            kicker={t('home.seasonalKicker')}
            title={<span id="home-seasonal-title">{t(`home.seasonTitle.${season}`)}</span>}
            subtitle={t(`home.seasonSubtitle.${season}`)}
            action={
              <ButtonLink to={`/recipes?season=${season}`} variant="outline" size="sm">
                {t('common.viewAll')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }).map((_, index) => <RecipeCardSkeleton key={index} />)
              : data && data.seasonal.length > 0
                ? data.seasonal.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      favorite={favoriteIds.has(recipe.id)}
                      onToggleFavorite={() => void toggle(recipe.id)}
                    />
                  ))
                : null}
          </div>
          {!loading && data && data.seasonal.length === 0 ? (
            <p className="mt-8 text-sm text-ink-muted">{t('regions.empty')}</p>
          ) : null}
        </Container>
      </section>

      {/* ---------------------------- Recently added ----------------------- */}
      <section className="border-t border-line bg-ivory py-16 sm:py-20" aria-labelledby="home-recent-title">
        <Container>
          <SectionHeading
            kicker={t('home.recentKicker')}
            title={<span id="home-recent-title">{t('home.recentTitle')}</span>}
            action={
              <ButtonLink to="/recipes?sort=newest" variant="outline" size="sm">
                {t('home.recentCta')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            }
          />
          <div className={cn('mt-9 grid gap-4', 'md:grid-cols-2')}>
            {loading
              ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-[116px] w-full" />)
              : data?.recent.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    variant="compact"
                    favorite={favoriteIds.has(recipe.id)}
                    onToggleFavorite={() => void toggle(recipe.id)}
                  />
                ))}
          </div>
          <div className="mt-10 flex items-center justify-center gap-2 text-[13px] text-ink-muted">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t('footer.disclaimerTitle')}: {t('recipe.sampleBadge')} — {t('home.aiNote')}</span>
          </div>
        </Container>
      </section>
    </>
  );
}

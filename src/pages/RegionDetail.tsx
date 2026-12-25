import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import type { Recipe, Region } from '@/types';
import { listRegions, queryRecipes } from '@/lib/api/catalog';
import { describeError, toAppError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useFavorites } from '@/hooks/useFavorites';
import { artworkForRegionSlug } from '@/components/FoodArtwork';
import { Container, Ornament, SectionHeading } from '@/components/ui/Section';
import { ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, ErrorState, RecipeCardSkeleton, SmartImage } from '@/components/ui/Feedback';
import { RecipeCard } from '@/components/recipe/RecipeCard';

export default function RegionDetailPage() {
  const { slug = '' } = useParams();
  const { t, L } = useLocale();
  const { favoriteIds, toggle } = useFavorites();
  const [region, setRegion] = useState<Region | null>(null);
  const [others, setOthers] = useState<Region[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useSeo({
    title: region ? L(region.name) : t('regions.title'),
    description: region ? `${L(region.tagline)} — ${L(region.description)}` : t('regions.subtitle'),
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setRegion(null);
    (async () => {
      const allRegions = await listRegions();
      const found = allRegions.find((item) => item.slug === slug) ?? null;
      if (!active) return;
      setRegion(found);
      setOthers(allRegions.filter((item) => item.slug !== slug && (item.recipeCount ?? 0) > 0).slice(0, 4));
      if (!found) {
        setRecipes([]);
        setLoading(false);
        return;
      }
      const result = await queryRecipes({ region: slug, sort: 'popular' }, { pageSize: 24 });
      if (!active) return;
      setRecipes(result.items);
      setLoading(false);
    })().catch((err: unknown) => {
      if (!active) return;
      setError(toAppError(err));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug, reloadKey]);

  if (!loading && !error && !region) {
    return (
      <Container className="py-20">
        <EmptyState
          artwork="generic"
          title={t('notFound.title')}
          body={t('notFound.body')}
          action={
            <ButtonLink to="/regions" variant="outline" size="sm">
              {t('regions.backToRegions')}
            </ButtonLink>
          }
        />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-20">
        <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
      </Container>
    );
  }

  const count = region?.recipeCount ?? recipes.length;

  return (
    <div>
      {/* Region hero */}
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-8 sm:py-10">
          <Link to="/regions" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-muted transition-colors hover:text-burgundy">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('regions.backToRegions')}
          </Link>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="kicker">{t('regions.kicker')}</p>
              <h1 className="mt-3 text-[42px] leading-[1.04] sm:text-[58px]">{region ? L(region.name) : '…'}</h1>
              {region ? <p className="mt-3 font-display text-[24px] font-medium italic leading-snug text-burgundy">{L(region.tagline)}</p> : null}
              {region ? <p className="mt-5 max-w-xl text-[16px] leading-[1.8] text-ink-soft">{L(region.description)}</p> : null}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Badge tone="ink" icon={<MapPin className="h-3 w-3" aria-hidden="true" />}>
                  {count > 0 ? (count === 1 ? t('regions.recipesCountOne') : t('regions.recipesCount', { count })) : t('regions.recipesCountZero')}
                </Badge>
                <span className="text-[12.5px] text-ink-muted">{t('regions.sampleNote')}</span>
              </div>
            </div>
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="aspect-[16/10] overflow-hidden rounded-sm border border-line bg-paper shadow-card">
                <SmartImage
                  src={region?.imageUrl}
                  alt={region ? L(region.name) : ''}
                  variant={artworkForRegionSlug(slug)}
                  className="h-full w-full"
                  eager
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Recipe list */}
      <section className="py-12 sm:py-16">
        <Container>
          <SectionHeading kicker={t('nav.recipes')} title={t('regions.regionRecipesTitle', { region: region ? L(region.name) : '' })} />
          {loading ? (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <RecipeCardSkeleton key={index} />
              ))}
            </div>
          ) : recipes.length > 0 ? (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  favorite={favoriteIds.has(recipe.id)}
                  onToggleFavorite={() => void toggle(recipe.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-9"
              artwork="generic"
              title={t('regions.recipesCountZero')}
              body={t('regions.empty')}
              action={
                <ButtonLink to="/ai-chef" size="sm">
                  {t('recipes.emptyCta')}
                </ButtonLink>
              }
              secondaryAction={
                <ButtonLink to="/recipes" variant="outline" size="sm">
                  {t('recipe.backToRecipes')}
                </ButtonLink>
              }
            />
          )}
        </Container>
      </section>

      {others.length > 0 ? (
        <section className="border-t border-line bg-ivory-200/50 py-12 sm:py-14">
          <Container>
            <Ornament className="mb-8 max-w-[180px]" />
            <h2 className="text-[26px] leading-tight">{t('regions.otherRegions')}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((item) => (
                <Link
                  key={item.id}
                  to={`/regions/${item.slug}`}
                  className="group flex items-center gap-4 rounded-sm border border-line bg-paper p-3 transition-colors hover:border-line-strong"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-sm">
                    <SmartImage src={item.imageUrl} alt={L(item.name)} variant={artworkForRegionSlug(item.slug)} className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-[19px] font-semibold leading-tight transition-colors group-hover:text-burgundy">{L(item.name)}</p>
                    <p className="mt-0.5 line-clamp-1 text-[12.5px] text-ink-muted">{L(item.tagline)}</p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-burgundy">
                      {t('regions.explore')} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </div>
  );
}

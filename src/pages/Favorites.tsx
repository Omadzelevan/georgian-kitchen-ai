import { useEffect, useMemo, useState } from 'react';
import { Heart } from 'lucide-react';
import type { Recipe } from '@/types';
import { getRecipesByIds } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/hooks/useFavorites';
import { Container, Ornament } from '@/components/ui/Section';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState, ErrorState, RecipeCardSkeleton } from '@/components/ui/Feedback';
import { RecipeCard } from '@/components/recipe/RecipeCard';

export default function FavoritesPage() {
  const { t } = useLocale();
  const { user } = useAuth();
  const { favoriteIds, loading, toggle } = useFavorites();

  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useSeo({ title: t('favorites.title'), description: t('favorites.subtitle'), noindex: true });

  const idsKey = useMemo(() => Array.from(favoriteIds).sort().join(','), [favoriteIds]);

  useEffect(() => {
    if (loading) return;
    let active = true;
    setError(null);
    const ids = idsKey ? idsKey.split(',') : [];
    if (ids.length === 0) {
      setRecipes([]);
      return;
    }
    getRecipesByIds(ids)
      .then((list) => {
        if (active) setRecipes(list);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err);
          setRecipes([]);
        }
      });
    return () => {
      active = false;
    };
  }, [idsKey, loading, reloadKey]);

  // Preserve the order of favoriteIds (newest first) and drop anything unfavorited since load.
  const visible = useMemo(() => {
    if (!recipes) return null;
    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const ordered: Recipe[] = [];
    for (const id of Array.from(favoriteIds)) {
      const found = byId.get(id);
      if (found) ordered.push(found);
    }
    return ordered;
  }, [recipes, favoriteIds]);

  const isLoading = loading || (visible === null && !error);

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-10 sm:py-14">
          <p className="kicker">{t('favorites.kicker')}</p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-[38px] leading-[1.05] sm:text-[50px]">{t('favorites.title')}</h1>
              <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-ink-muted">{t('favorites.subtitle')}</p>
            </div>
            {visible && visible.length > 0 ? (
              <p className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-soft">
                <Heart className="h-4 w-4 fill-burgundy text-burgundy" aria-hidden="true" />
                {visible.length === 1 ? t('favorites.countOne') : t('favorites.count', { count: visible.length })}
              </p>
            ) : null}
          </div>
          <Ornament className="mt-8 max-w-[160px]" />
        </Container>
      </section>

      <Container className="py-10 sm:py-14">
        {!user ? (
          <EmptyState
            artwork="generic"
            title={t('favorites.loginRequiredTitle')}
            body={t('favorites.loginRequiredBody')}
            action={
              <ButtonLink to="/login" state={{ from: '/favorites' }} size="sm">
                {t('nav.signIn')}
              </ButtonLink>
            }
          />
        ) : error ? (
          <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <RecipeCardSkeleton key={index} />
            ))}
          </div>
        ) : visible && visible.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((recipe) => (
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
            artwork="khinkali"
            title={t('favorites.emptyTitle')}
            body={t('favorites.emptyBody')}
            action={
              <ButtonLink to="/recipes" size="sm">
                {t('favorites.emptyCta')}
              </ButtonLink>
            }
          />
        )}
      </Container>
    </div>
  );
}

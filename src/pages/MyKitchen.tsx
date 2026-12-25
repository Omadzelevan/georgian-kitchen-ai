import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  ChefHat,
  Heart,
  History,
  ListChecks,
  ShoppingBasket,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import type { Recipe, SavedAiSuggestion, ShoppingList } from '@/types';
import { getRecipesBySlugs } from '@/lib/api/catalog';
import { deleteSavedSuggestion, listSavedSuggestions } from '@/lib/api/ai';
import { listShoppingLists } from '@/lib/api/shopping';
import { describeError } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useFavorites } from '@/hooks/useFavorites';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { Container, Ornament } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { RecipeCard } from '@/components/recipe/RecipeCard';

interface KitchenData {
  suggestions: SavedAiSuggestion[];
  lists: ShoppingList[];
  recent: Recipe[];
}

export default function MyKitchenPage() {
  const { t, date } = useLocale();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const { favoriteIds, toggle } = useFavorites();
  const { slugs: recentSlugs, clear: clearRecent } = useRecentlyViewed();

  const [data, setData] = useState<KitchenData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [openSuggestion, setOpenSuggestion] = useState<SavedAiSuggestion | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useSeo({ title: t('kitchen.title'), description: t('kitchen.guestBody'), noindex: true });

  const userId = user?.id ?? null;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    (async () => {
      const recentPromise = recentSlugs.length > 0 ? getRecipesBySlugs(recentSlugs).catch(() => [] as Recipe[]) : Promise.resolve([] as Recipe[]);
      const suggestionsPromise = userId ? listSavedSuggestions(userId).catch(() => [] as SavedAiSuggestion[]) : Promise.resolve([] as SavedAiSuggestion[]);
      const listsPromise = userId ? listShoppingLists(userId).catch(() => [] as ShoppingList[]) : Promise.resolve([] as ShoppingList[]);
      const [recent, suggestions, lists] = await Promise.all([recentPromise, suggestionsPromise, listsPromise]);
      if (!active) return;
      const order = new Map(recentSlugs.map((slug, index) => [slug, index]));
      recent.sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99));
      setData({ suggestions, lists, recent });
      setLoading(false);
    })().catch((err: unknown) => {
      if (!active) return;
      setError(err);
      setLoading(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, reloadKey, recentSlugs.join('|')]);

  const statItems = useMemo(
    () => [
      { key: 'favorites', label: t('kitchen.statFavorites'), value: favoriteIds.size, icon: Heart, to: '/favorites' },
      { key: 'suggestions', label: t('kitchen.statSuggestions'), value: data?.suggestions.length ?? 0, icon: Sparkles, to: '/ai-chef' },
      { key: 'lists', label: t('kitchen.statLists'), value: data?.lists.length ?? 0, icon: ListChecks, to: '/shopping-list' },
      { key: 'viewed', label: t('kitchen.statViewed'), value: recentSlugs.length, icon: History, to: null },
    ],
    [favoriteIds.size, data, recentSlugs.length, t],
  );

  const handleDeleteSuggestion = useCallback(
    async (suggestionId: string) => {
      if (!user) return;
      setDeletingId(suggestionId);
      try {
        await deleteSavedSuggestion(user.id, suggestionId);
        setData((current) => (current ? { ...current, suggestions: current.suggestions.filter((item) => item.id !== suggestionId) } : current));
        setOpenSuggestion((current) => (current?.id === suggestionId ? null : current));
        toast.success(t('kitchen.savedRemoved'));
      } catch (err) {
        toast.error(describeError(t, err));
      } finally {
        setDeletingId(null);
      }
    },
    [user, toast, t],
  );

  /* ------------------------------ Guest view ------------------------------ */

  if (!authLoading && !user) {
    return (
      <div className="bg-ivory">
        <section className="border-b border-line bg-ivory-200/50">
          <Container className="py-12 text-center sm:py-16">
            <p className="kicker">{t('kitchen.kicker')}</p>
            <h1 className="mt-4 text-[38px] leading-[1.06] sm:text-[52px]">{t('kitchen.guestTitle')}</h1>
            <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-ink-muted">{t('kitchen.guestBody')}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/login" state={{ from: '/my-kitchen' }}>
                {t('kitchen.guestCta')}
              </ButtonLink>
              <ButtonLink to="/register" variant="outline">
                {t('kitchen.guestCtaSecondary')}
              </ButtonLink>
            </div>
            <Ornament className="mx-auto mt-10 max-w-[180px]" />
          </Container>
        </section>

        <Container className="py-12 sm:py-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[28px] leading-tight">{t('kitchen.recentTitle')}</h2>
              <p className="mt-1.5 text-sm text-ink-muted">{t('kitchen.recentEmpty')}</p>
            </div>
          </div>
          {data && data.recent.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.recent.slice(0, 4).map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <EmptyState
              artwork="generic"
              title={t('kitchen.recentEmpty')}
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

  const displayName = user?.displayName ?? '';
  const firstName = displayName.split(/\s+/)[0] || displayName;

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-10 sm:py-14">
          <p className="kicker">{t('kitchen.kicker')}</p>
          <h1 className="mt-3 text-[38px] leading-[1.05] sm:text-[50px]">{t('kitchen.title')}</h1>
          {user ? <p className="mt-3 font-display text-[22px] italic text-burgundy">{t('kitchen.greeting', { name: firstName })}</p> : null}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statItems.map((stat) => {
              const Icon = stat.icon;
              const inner = (
                <>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ivory-50 text-burgundy">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="mt-4 block font-display text-[36px] font-semibold leading-none text-ink">{stat.value}</span>
                  <span className="mt-1.5 block text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">{stat.label}</span>
                </>
              );
              return stat.to ? (
                <Link
                  key={stat.key}
                  to={stat.to}
                  className="rounded-sm border border-line bg-paper p-5 transition-colors hover:border-line-strong hover:shadow-card"
                >
                  {inner}
                </Link>
              ) : (
                <div key={stat.key} className="rounded-sm border border-line bg-paper p-5">
                  {inner}
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <ButtonLink to="/favorites" variant="outline" size="sm">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              {t('kitchen.quickFavorites')}
            </ButtonLink>
            <ButtonLink to="/shopping-list" variant="outline" size="sm">
              <ShoppingBasket className="h-3.5 w-3.5" aria-hidden="true" />
              {t('kitchen.quickShopping')}
            </ButtonLink>
            <ButtonLink to="/ai-chef" variant="outline" size="sm">
              <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
              {t('kitchen.quickAi')}
            </ButtonLink>
            <ButtonLink to="/profile" variant="outline" size="sm">
              <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
              {t('kitchen.quickProfile')}
            </ButtonLink>
          </div>
        </Container>
      </section>

      <Container className="space-y-14 py-10 sm:py-14">
        {error ? <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} /> : null}

        {/* Recently viewed */}
        <section aria-labelledby="kitchen-recent-title">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <h2 id="kitchen-recent-title" className="text-[28px] leading-none">
              {t('kitchen.recentTitle')}
            </h2>
            {data && data.recent.length > 0 ? (
              <button
                type="button"
                onClick={clearRecent}
                className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[12.5px] font-medium text-ink-muted transition-colors hover:text-burgundy"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {t('common.clearAll')}
              </button>
            ) : null}
          </div>
          {loading ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/3] w-full" />
              ))}
            </div>
          ) : data && data.recent.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.recent.slice(0, 8).map((recipe) => (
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
              className="mt-6"
              artwork="generic"
              title={t('kitchen.recentEmpty')}
              action={
                <ButtonLink to="/recipes" size="sm">
                  {t('favorites.emptyCta')}
                </ButtonLink>
              }
            />
          )}
        </section>

        {/* Saved AI suggestions */}
        <section aria-labelledby="kitchen-saved-title">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 id="kitchen-saved-title" className="text-[28px] leading-none">
                {t('kitchen.savedTitle')}
              </h2>
              <p className="mt-2 text-[13px] text-ink-muted">{t('kitchen.savedPreviewNote')}</p>
            </div>
            <ButtonLink to="/ai-chef" variant="outline" size="sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('kitchen.savedEmptyCta')}
            </ButtonLink>
          </div>
          {loading ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-36 w-full" />
              ))}
            </div>
          ) : data && data.suggestions.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {data.suggestions.map((saved) => (
                <article key={saved.id} className="flex flex-col rounded-sm border border-line bg-paper p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <Badge tone="gold" icon={<Sparkles className="h-3 w-3" aria-hidden="true" />}>
                      {t('kitchen.savedPreviewNote')}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSuggestion(saved.id)}
                      disabled={deletingId === saved.id}
                      aria-label={t('kitchen.savedRemove')}
                      className="rounded-sm p-1.5 text-ink-muted transition-colors hover:bg-burgundy-tint hover:text-burgundy disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <h3 className="mt-3 font-display text-[24px] leading-tight">
                    <button type="button" onClick={() => setOpenSuggestion(saved)} className="text-left transition-colors hover:text-burgundy">
                      {saved.suggestion.dishName}
                    </button>
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-[14px] leading-relaxed text-ink-muted">{saved.suggestion.description}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
                    <span className="text-[12px] text-ink-muted">{t('kitchen.savedAt', { date: date(saved.savedAt) })}</span>
                    <button
                      type="button"
                      onClick={() => setOpenSuggestion(saved)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-burgundy underline-offset-4 hover:underline"
                    >
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.showMore')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-6"
              artwork="ai"
              title={t('kitchen.savedEmpty')}
              action={
                <ButtonLink to="/ai-chef" size="sm">
                  {t('kitchen.savedEmptyCta')}
                </ButtonLink>
              }
            />
          )}
        </section>

        {/* Shopping lists */}
        <section aria-labelledby="kitchen-lists-title">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <h2 id="kitchen-lists-title" className="text-[28px] leading-none">
              {t('kitchen.listsTitle')}
            </h2>
            <ButtonLink to="/shopping-list" variant="outline" size="sm">
              <ShoppingBasket className="h-3.5 w-3.5" aria-hidden="true" />
              {t('kitchen.openLists')}
            </ButtonLink>
          </div>
          {loading ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-28 w-full" />
              ))}
            </div>
          ) : data && data.lists.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.lists.map((list) => {
                const total = list.items.length;
                const bought = list.items.filter((item) => item.checked).length;
                const remaining = total - bought;
                return (
                  <Link
                    key={list.id}
                    to="/shopping-list"
                    className="group rounded-sm border border-line bg-paper p-5 transition-colors hover:border-line-strong hover:shadow-card"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="truncate font-display text-[22px] font-semibold leading-tight transition-colors group-hover:text-burgundy">
                        {list.title}
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-burgundy" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-[13px] text-ink-muted">
                      {total === 0 ? t('shopping.emptyListTitle') : remaining === 0 ? t('shopping.allDone') : t('kitchen.itemsCount', { count: remaining })}
                    </p>
                    {total > 0 ? (
                      <>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ivory-300" aria-hidden="true">
                          <div className="h-full rounded-full bg-olive transition-[width]" style={{ width: `${Math.round((bought / total) * 100)}%` }} />
                        </div>
                        <p className="mt-2 text-[12px] text-ink-muted">{t('shopping.checkedCount', { checked: bought, total })}</p>
                      </>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState className="mt-6" artwork="generic" title={t('kitchen.listsEmpty')} />
          )}
        </section>
      </Container>

      <Modal
        open={openSuggestion !== null}
        onClose={() => setOpenSuggestion(null)}
        title={openSuggestion?.suggestion.dishName ?? ''}
        size="lg"
      >
        {openSuggestion ? (
          <div>
            <p className="text-[13px] leading-relaxed text-ink-muted">{t('ai.suggestResultDesc')}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{openSuggestion.suggestion.description}</p>

            <div className="mt-5 grid gap-7 sm:grid-cols-2">
              <div>
                <h3 className="text-[22px] leading-none">{t('ai.ingredients')}</h3>
                <ul className="mt-3 divide-y divide-line/70 border-y border-line">
                  {openSuggestion.suggestion.ingredients.map((item, index) => (
                    <li key={`${item.name}-${index}`} className="flex items-baseline justify-between gap-3 py-2 text-[14px]">
                      <span className={cn('text-ink-soft', item.missing && 'text-burgundy')}>{item.name}</span>
                      <span className="shrink-0 font-medium tabular-nums text-ink">{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[22px] leading-none">{t('ai.method')}</h3>
                <ol className="mt-3 space-y-3">
                  {openSuggestion.suggestion.steps.map((step, index) => (
                    <li key={index} className="flex gap-3 text-[14px] leading-relaxed text-ink-soft">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy-tint font-display text-[13px] font-semibold text-burgundy">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {openSuggestion.suggestion.safetyWarnings.length > 0 ? (
              <div className="mt-5 rounded-sm border border-[#C8963E]/40 bg-[#FBF3E2] px-4 py-3.5 text-[13.5px] leading-relaxed text-[#6B4E1E]">
                <p className="font-semibold">{t('ai.safety')}</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {openSuggestion.suggestion.safetyWarnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-[12.5px] text-ink-muted">{t('kitchen.savedAt', { date: date(openSuggestion.savedAt) })}</span>
              <Button
                variant="danger"
                size="sm"
                loading={deletingId === openSuggestion.id}
                onClick={() => void handleDeleteSuggestion(openSuggestion.id)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('kitchen.savedRemove')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

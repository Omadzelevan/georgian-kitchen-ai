import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Flame,
  Heart,
  Info,
  Leaf,
  Minus,
  Plus,
  Share2,
  ShoppingBasket,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Users,
} from 'lucide-react';
import type { RatingSummary, Recipe, RecipeComment } from '@/types';
import { getRecipeBySlug, getRelatedRecipes } from '@/lib/api/catalog';
import { addComment, deleteOwnComment, getRatingSummary, listComments, rateRecipe } from '@/lib/api/community';
import { addShoppingItems, ensureDefaultList } from '@/lib/api/shopping';
import { buildShoppingItemsFromRecipe } from '@/lib/shopping';
import { getIngredientName } from '@/lib/ingredientMatch';
import { formatQuantity, clampServings, MIN_SERVINGS, MAX_SERVINGS } from '@/lib/scaling';
import { describeError } from '@/lib/errors';
import { copyToClipboard, cn } from '@/lib/utils';
import { getCategoryBySlug } from '@/data/categories';
import { getRegionBySlug } from '@/data/regions';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useFavorites } from '@/hooks/useFavorites';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { artworkForRecipeSlug } from '@/components/FoodArtwork';
import { Container, Ornament, SectionHeading } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Form';
import { EmptyState, ErrorState, PageLoader, SmartImage } from '@/components/ui/Feedback';
import { RatingStars, StarRating } from '@/components/ui/StarRating';
import { VideoPlayer } from '@/components/ui/VideoPlayer';
import { FavoriteButton } from '@/components/recipe/FavoriteButton';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { StepTimer } from '@/components/recipe/StepTimer';

export default function RecipeDetailPage() {
  const { slug = '' } = useParams();
  const { t, L, locale, duration, date } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { favoriteIds, toggle: toggleFavorite } = useFavorites();
  const { record: recordViewed } = useRecentlyViewed();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [related, setRelated] = useState<Recipe[]>([]);
  const [comments, setComments] = useState<RecipeComment[]>([]);
  const [rating, setRating] = useState<RatingSummary>({ average: 0, count: 0, myRating: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [servings, setServings] = useState(1);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [addingToList, setAddingToList] = useState(false);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  const userId = user?.id ?? null;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setRecipe(null);
    setRelated([]);
    setComments([]);
    setCommentBody('');
    setCommentError(null);

    (async () => {
      const found = await getRecipeBySlug(slug);
      if (!active) return;
      if (!found) {
        setLoading(false);
        return;
      }
      setRecipe(found);
      setServings(clampServings(found.baseServings));
      setChecked(new Set());
      recordViewed(found.slug);
      setLoading(false);

      const [relatedRecipes, commentList, ratingSummary] = await Promise.all([
        getRelatedRecipes(found, 3).catch(() => [] as Recipe[]),
        listComments(found.slug).catch(() => [] as RecipeComment[]),
        getRatingSummary(found.id, userId).catch(() => ({ average: found.ratingAvg, count: found.ratingCount, myRating: null })),
      ]);
      if (!active) return;
      setRelated(relatedRecipes);
      setComments(commentList);
      setRating(ratingSummary);
    })().catch((err: unknown) => {
      if (!active) return;
      setError(err);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug, userId, reloadKey, recordViewed]);

  const category = recipe ? getCategoryBySlug(recipe.categorySlug) : undefined;
  const region = recipe ? getRegionBySlug(recipe.regionSlug) : undefined;

  const jsonLd = useMemo(() => {
    if (!recipe) return null;
    const data: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Recipe',
      name: L(recipe.title),
      description: L(recipe.summary),
      inLanguage: locale,
      recipeCategory: category ? L(category.name) : recipe.categorySlug,
      recipeCuisine: 'Georgian',
      prepTime: `PT${recipe.prepMinutes}M`,
      cookTime: `PT${recipe.cookMinutes}M`,
      totalTime: `PT${recipe.prepMinutes + recipe.cookMinutes}M`,
      recipeYield: String(recipe.baseServings),
      recipeIngredient: recipe.ingredients.map((item) => {
        const name = L(getIngredientName(item.ingredientSlug));
        if (item.unit === 'to_taste') return name;
        return `${formatQuantity(item.quantity, item.unit, recipe.baseServings, recipe.baseServings, locale)} ${t(`units.${item.unit}`)} ${name}`;
      }),
      recipeInstructions: recipe.steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        text: L(step.text),
      })),
      isAccessibleForFree: true,
    };
    if (recipe.ratingCount > 0) {
      data.aggregateRating = { '@type': 'AggregateRating', ratingValue: recipe.ratingAvg, reviewCount: recipe.ratingCount };
    }
    return data;
  }, [recipe, category, locale, L, t]);

  useSeo({
    title: recipe ? L(recipe.title) : t('recipe.notFoundTitle'),
    description: recipe ? L(recipe.summary) : t('recipe.notFoundBody'),
    type: 'article',
    jsonLd,
    noindex: !loading && !recipe,
  });

  const goToLogin = useCallback(() => {
    navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
  }, [navigate, location.pathname, location.search]);

  const changeServings = (delta: number) => setServings((current) => clampServings(current + delta));

  const toggleChecked = (ingredientSlug: string) => {
    setChecked((previous) => {
      const next = new Set(previous);
      if (next.has(ingredientSlug)) next.delete(ingredientSlug);
      else next.add(ingredientSlug);
      return next;
    });
  };

  const handleAddToList = async () => {
    if (!recipe) return;
    if (!user) {
      toast.info(t('auth.loginRequired'));
      goToLogin();
      return;
    }
    setAddingToList(true);
    try {
      const list = await ensureDefaultList(user.id, locale);
      const items = buildShoppingItemsFromRecipe(recipe, servings);
      const updated = await addShoppingItems(user.id, list.id, items);
      toast.success(t('recipe.addedToShoppingList', { name: updated.title }));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setAddingToList(false);
    }
  };

  const handleRate = async (score: number) => {
    if (!recipe) return;
    if (!user) {
      toast.info(t('recipe.commentLoginPrompt'));
      goToLogin();
      return;
    }
    setRatingBusy(true);
    try {
      const result = await rateRecipe(recipe.id, user.id, score);
      setRating({ average: result.average, count: result.count, myRating: result.myRating });
      setRecipe((current) => (current ? { ...current, ratingAvg: result.average, ratingCount: result.count } : current));
      toast.success(t('recipe.ratingSaved'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setRatingBusy(false);
    }
  };

  const handleCommentSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!recipe) return;
    if (!user) {
      goToLogin();
      return;
    }
    const clean = commentBody.trim();
    if (clean.length < 2) {
      setCommentError(t('validation.commentMin'));
      return;
    }
    if (clean.length > 2000) {
      setCommentError(t('validation.commentMax'));
      return;
    }
    setCommentError(null);
    setCommentSubmitting(true);
    try {
      const created = await addComment({ recipeId: recipe.id, recipeSlug: recipe.slug, user, body: clean });
      setComments((current) => [created, ...current]);
      setCommentBody('');
      toast.success(t('recipe.commentPosted'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm(t('recipe.commentDeleteConfirm'))) return;
    setDeletingCommentId(commentId);
    try {
      await deleteOwnComment(commentId);
      setComments((current) => current.filter((comment) => comment.id !== commentId));
      toast.success(t('recipe.commentDeleted'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setDeletingCommentId(null);
    }
  };

  const handleShare = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) toast.success(t('recipe.linkCopied'));
    else toast.error(t('errors.generic'));
  };

  if (loading) return <PageLoader label={t('common.loading')} />;

  if (error) {
    return (
      <Container className="py-20">
        <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
      </Container>
    );
  }

  if (!recipe) {
    return (
      <Container className="py-20">
        <EmptyState
          artwork="generic"
          title={t('recipe.notFoundTitle')}
          body={t('recipe.notFoundBody')}
          action={
            <ButtonLink to="/recipes" size="sm">
              {t('recipe.backToRecipes')}
            </ButtonLink>
          }
          secondaryAction={
            <ButtonLink to="/ai-chef" variant="outline" size="sm">
              {t('recipes.emptyCta')}
            </ButtonLink>
          }
        />
      </Container>
    );
  }

  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  const isFavorite = favoriteIds.has(recipe.id);
  const localizedVideoTitle = L(recipe.video?.title) || L(recipe.title);

  return (
    <article className="bg-ivory">
      {/* ------------------------------ Header ------------------------------ */}
      <header className="border-b border-line bg-ivory-200/40">
        <Container className="py-8 sm:py-10">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
            <Link to="/recipes" className="inline-flex items-center gap-1.5 font-medium text-ink-soft transition-colors hover:text-burgundy">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t('recipe.breadcrumbRecipes')}
            </Link>
            <span aria-hidden="true">/</span>
            {region ? (
              <Link to={`/regions/${region.slug}`} className="transition-colors hover:text-burgundy">
                {L(region.name)}
              </Link>
            ) : null}
            <span aria-hidden="true">/</span>
            <span className="truncate text-ink">{L(recipe.title)}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-burgundy">
                {category ? <span>{L(category.name)}</span> : null}
                {category && region ? <span className="text-ink-faint" aria-hidden="true">·</span> : null}
                {region ? <span className="text-ink-muted">{L(region.name)}</span> : null}
                {recipe.isSample ? (
                  <>
                    <span className="text-ink-faint" aria-hidden="true">·</span>
                    <Badge tone="gold">{t('recipe.sampleBadge')}</Badge>
                  </>
                ) : null}
              </div>

              <h1 className="mt-4 text-[38px] leading-[1.06] sm:text-[50px] lg:text-[54px]">{L(recipe.title)}</h1>
              <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{L(recipe.summary)}</p>

              <dl className="mt-7 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">{t('recipe.prep')}</dt>
                  <dd className="mt-1 font-display text-[20px] font-semibold leading-none text-ink">{duration(recipe.prepMinutes)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">{t('recipe.cook')}</dt>
                  <dd className="mt-1 font-display text-[20px] font-semibold leading-none text-ink">{duration(recipe.cookMinutes)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">{t('recipe.total')}</dt>
                  <dd className="mt-1 font-display text-[20px] font-semibold leading-none text-ink">{duration(totalMinutes)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">{t('difficulty.label')}</dt>
                  <dd className="mt-1 font-display text-[20px] font-semibold leading-none text-ink">{t(`difficulty.${recipe.difficulty}`)}</dd>
                </div>
              </dl>

              {(recipe.dietary.length > 0 || recipe.seasonal.length > 0) && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {recipe.dietary.map((tag) => (
                    <Badge key={tag} tone="olive" icon={<Leaf className="h-3 w-3" aria-hidden="true" />}>
                      {t(`dietary.${tag}`)}
                    </Badge>
                  ))}
                  {recipe.seasonal.map((season) => (
                    <Badge key={season} tone="outline">
                      {t(`seasons.${season}`)}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-line bg-paper shadow-card">
                <SmartImage src={recipe.images.main} alt={L(recipe.title)} variant={artworkForRecipeSlug(recipe.slug)} className="h-full w-full" eager />
                <div className="absolute right-4 top-4 flex items-center gap-2">
                  <FavoriteButton active={isFavorite} onToggle={() => void toggleFavorite(recipe.id)} />
                </div>
              </div>
            </div>
          </div>

          {recipe.isSample ? (
            <p className="mt-8 flex items-start gap-3 rounded-sm border border-[#C8963E]/40 bg-[#FBF3E2] px-4 py-3.5 text-[13.5px] leading-relaxed text-[#6B4E1E]" role="note">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('recipe.sampleNotice')}</span>
            </p>
          ) : null}
        </Container>
      </header>

      {/* ------------------------------- Body ------------------------------- */}
      <Container className="py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-12 lg:col-span-8">
            {/* Intro */}
            <section aria-label={t('recipe.breadcrumbRecipes')}>
              <div className="prose-editorial max-w-prose2">
                {L(recipe.intro)
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index} className={index === 0 ? 'text-[17.5px] leading-[1.85] text-ink-soft' : undefined}>
                      {paragraph}
                    </p>
                  ))}
              </div>
            </section>

            {/* Ingredients */}
            <section aria-labelledby="ingredients-title" className="scroll-mt-24 rounded-sm border border-line bg-paper">
              <div className="flex flex-col gap-5 border-b border-line px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div>
                  <h2 id="ingredients-title" className="text-[30px] leading-none">
                    {t('recipe.ingredients')}
                  </h2>
                  <p className="mt-2 text-[13px] text-ink-muted">{t('recipe.ingredientsFor', { count: servings })}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('recipe.servings')}</span>
                  <div className="flex items-center rounded-sm border border-line-strong bg-ivory-50" role="group" aria-label={t('recipe.adjustServings')}>
                    <button
                      type="button"
                      onClick={() => changeServings(-1)}
                      disabled={servings <= MIN_SERVINGS}
                      aria-label={t('recipe.decreaseServings')}
                      className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-ivory-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <output className="flex h-10 min-w-[52px] items-center justify-center border-x border-line-strong px-2 font-display text-[22px] font-semibold tabular-nums leading-none text-ink" aria-live="polite">
                      {servings}
                    </output>
                    <button
                      type="button"
                      onClick={() => changeServings(1)}
                      disabled={servings >= MAX_SERVINGS}
                      aria-label={t('recipe.increaseServings')}
                      className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-ivory-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="px-5 pt-5 sm:px-7">
                <p className="flex items-center gap-2 text-[12.5px] text-ink-muted">
                  <Check className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                  {t('recipe.markHave')}
                </p>
              </div>

              <ul className="divide-y divide-line/70 px-5 py-3 sm:px-7">
                {recipe.ingredients.map((item) => {
                  const isChecked = checked.has(item.ingredientSlug);
                  const inputId = `ing-${item.ingredientSlug}`;
                  const quantityText = item.unit === 'to_taste' ? '' : formatQuantity(item.quantity, item.unit, recipe.baseServings, servings, locale);
                  return (
                    <li key={item.ingredientSlug} className="flex items-start gap-3.5 py-3.5">
                      <input
                        id={inputId}
                        type="checkbox"
                        className="checkbox-ink mt-1"
                        checked={isChecked}
                        onChange={() => toggleChecked(item.ingredientSlug)}
                      />
                      <label htmlFor={inputId} className="flex min-w-0 flex-1 cursor-pointer flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <span className="min-w-[86px] shrink-0 font-sans text-[14.5px] font-semibold tabular-nums text-ink">
                          {item.unit === 'to_taste' ? (
                            <span className="font-normal italic text-ink-muted">{t('units.to_taste')}</span>
                          ) : (
                            <>
                              {quantityText} <span className="font-normal text-ink-muted">{t(`units.${item.unit}`)}</span>
                            </>
                          )}
                        </span>
                        <span className={cn('text-[15.5px] text-ink-soft transition-colors', isChecked && 'text-ink-faint line-through')}>
                          {L(getIngredientName(item.ingredientSlug))}
                        </span>
                        {item.optional ? <span className="text-[12.5px] italic text-ink-muted">({t('recipe.optional')})</span> : null}
                        {item.key ? (
                          <span className="inline-flex items-center gap-1 rounded-xs bg-burgundy-tint px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-burgundy" title={t('recipe.keyIngredient')}>
                            <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                            {t('recipe.keyIngredient')}
                          </span>
                        ) : null}
                        {item.note && L(item.note) ? <span className="w-full pl-0 text-[13px] italic text-ink-muted">{L(item.note)}</span> : null}
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-col gap-4 border-t border-line bg-ivory-50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <p className="text-[12.5px] leading-relaxed text-ink-muted">{t('recipe.ingredientsNote', { base: recipe.baseServings })}</p>
                <Button onClick={() => void handleAddToList()} loading={addingToList} className="shrink-0">
                  {addingToList ? (
                    t('recipe.addingToList')
                  ) : (
                    <>
                      <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                      {t('recipe.addToShoppingList')}
                    </>
                  )}
                </Button>
              </div>
            </section>

            {/* Method */}
            <section aria-labelledby="method-title">
              <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
                <h2 id="method-title" className="text-[30px] leading-none">
                  {t('recipe.steps')}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-muted">
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  {duration(totalMinutes)}
                </span>
              </div>

              <ol className="mt-8 space-y-10">
                {recipe.steps.map((step, index) => (
                  <li key={step.order} className="grid gap-5 sm:grid-cols-[56px_1fr] sm:gap-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-burgundy/30 bg-burgundy-tint font-display text-[22px] font-semibold text-burgundy">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                        {t('recipe.step')} {index + 1}
                      </p>
                      <p className="mt-2 max-w-prose2 text-[16.5px] leading-[1.8] text-ink-soft">{L(step.text)}</p>
                      {step.imageUrl ? (
                        <div className="mt-4 aspect-[16/9] max-w-xl overflow-hidden rounded-sm border border-line bg-paper">
                          <SmartImage src={step.imageUrl} alt={`${t('recipe.step')} ${index + 1}`} className="h-full w-full" />
                        </div>
                      ) : null}
                      {step.timerSeconds && step.timerSeconds > 0 ? (
                        <div className="max-w-xl">
                          <StepTimer seconds={step.timerSeconds} stepNumber={index + 1} />
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Tips */}
            {recipe.tips.length > 0 ? (
              <section aria-labelledby="tips-title" className="rounded-sm border border-olive/25 bg-olive-tint px-6 py-7 sm:px-8">
                <h2 id="tips-title" className="flex items-center gap-2.5 text-[26px] leading-none">
                  <Leaf className="h-5 w-5 text-olive-dark" aria-hidden="true" />
                  {t('recipe.tips')}
                </h2>
                <ul className="mt-5 space-y-3.5">
                  {recipe.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-soft">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-olive" aria-hidden="true" />
                      <span>{L(tip)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Video */}
            {recipe.video?.url ? (
              <section aria-labelledby="video-title">
                <div className="mb-5 flex items-end justify-between gap-4 border-b border-line pb-4">
                  <h2 id="video-title" className="text-[30px] leading-none">
                    {t('recipe.watchVideo')}
                  </h2>
                </div>
                <div className="overflow-hidden rounded-sm border border-line bg-paper">
                  <VideoPlayer
                    url={recipe.video.url}
                    title={localizedVideoTitle}
                    credit={recipe.video.credit}
                    artwork={artworkForRecipeSlug(recipe.slug)}
                  />
                </div>
                <p className="mt-3 text-[13px] text-ink-muted">
                  {recipe.video.credit ? `${t('recipe.videoCredit', { credit: recipe.video.credit })} · ` : ''}
                  {localizedVideoTitle}
                </p>
              </section>
            ) : null}

            {/* Ratings */}
            <section aria-labelledby="ratings-title" className="rounded-sm border border-line bg-paper px-6 py-7 sm:px-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="ratings-title" className="text-[26px] leading-none">
                    {t('recipe.rateThis')}
                  </h2>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="font-display text-[44px] font-semibold leading-none text-ink">
                      {rating.count > 0 ? rating.average.toFixed(1) : '—'}
                    </span>
                    <div>
                      <RatingStars value={rating.average} size="md" />
                      <p className="mt-1 text-[12.5px] text-ink-muted">
                        {rating.count === 0
                          ? t('recipe.noRatings')
                          : rating.count === 1
                            ? t('recipe.ratingCountOne')
                            : t('recipe.ratingsCount', { count: rating.count })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="sm:text-right">
                  {user ? (
                    <>
                      <p className="text-[13px] font-medium text-ink-soft">
                        {rating.myRating ? t('recipe.yourRating', { score: rating.myRating }) : t('recipe.rateHint')}
                      </p>
                      <div className="mt-2 inline-flex">
                        <StarRating value={rating.myRating} onChange={(score) => void handleRate(score)} disabled={ratingBusy} size="lg" />
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="max-w-xs text-[13.5px] leading-relaxed text-ink-muted">{t('recipe.commentLoginPrompt')}</p>
                      <ButtonLink to="/login" state={{ from: location.pathname }} variant="outline" size="sm" className="mt-3">
                        {t('recipe.signIn')}
                      </ButtonLink>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Comments */}
            <section aria-labelledby="comments-title">
              <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
                <h2 id="comments-title" className="text-[30px] leading-none">
                  {t('recipe.comments')}
                </h2>
                <span className="text-[13px] text-ink-muted">{t('recipe.commentsCount', { count: comments.length })}</span>
              </div>

              {user ? (
                <form onSubmit={(event) => void handleCommentSubmit(event)} className="mt-6 rounded-sm border border-line bg-paper p-5">
                  <label htmlFor="comment-body" className="field-label">
                    {t('recipe.comments')}
                  </label>
                  <Textarea
                    id="comment-body"
                    value={commentBody}
                    onChange={(event) => {
                      setCommentBody(event.target.value);
                      if (commentError) setCommentError(null);
                    }}
                    placeholder={t('recipe.commentPlaceholder')}
                    invalid={Boolean(commentError)}
                    maxLength={2000}
                    rows={3}
                  />
                  {commentError ? (
                    <p role="alert" className="mt-1.5 text-[13px] font-medium text-burgundy">
                      {commentError}
                    </p>
                  ) : null}
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <p className="text-[12.5px] text-ink-muted">{user.displayName}</p>
                    <Button type="submit" size="sm" loading={commentSubmitting}>
                      {commentSubmitting ? t('recipe.commentSubmitting') : t('recipe.commentSubmit')}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="mt-6 flex flex-col items-start gap-3 rounded-sm border border-line bg-paper px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-ink-muted">{t('recipe.commentLoginPrompt')}</p>
                  <ButtonLink to="/login" state={{ from: location.pathname }} variant="outline" size="sm">
                    {t('recipe.signIn')}
                  </ButtonLink>
                </div>
              )}

              {comments.length === 0 ? (
                <p className="mt-6 text-sm text-ink-muted">{t('recipe.commentEmpty')}</p>
              ) : (
                <ul className="mt-6 space-y-4">
                  {comments.map((comment) => (
                    <li key={comment.id} className="rounded-sm border border-line bg-paper px-5 py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory-200 text-[12px] font-semibold uppercase text-ink-soft">
                            {comment.authorName.trim().slice(0, 2) || '?'}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-ink">{comment.authorName}</p>
                            <p className="text-[12px] text-ink-muted">{date(comment.createdAt)}</p>
                          </div>
                        </div>
                        {user && (user.id === comment.userId || user.role === 'admin') ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteComment(comment.id)}
                            disabled={deletingCommentId === comment.id}
                            className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[12.5px] font-medium text-ink-muted transition-colors hover:bg-burgundy-tint hover:text-burgundy disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('recipe.commentDelete')}
                          </button>
                        ) : null}
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-soft">{comment.body}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* ------------------------------ Sidebar --------------------------- */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <div className="rounded-sm border border-line bg-paper p-6">
                <h2 className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-ink-muted">{t('recipe.total')}</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink-muted">
                      <Clock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                      {t('recipe.prep')}
                    </dt>
                    <dd className="font-medium text-ink">{duration(recipe.prepMinutes)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink-muted">
                      <Clock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                      {t('recipe.cook')}
                    </dt>
                    <dd className="font-medium text-ink">{duration(recipe.cookMinutes)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-line pt-3">
                    <dt className="flex items-center gap-2 text-ink-muted">
                      <Timer className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                      {t('recipe.total')}
                    </dt>
                    <dd className="font-semibold text-ink">{duration(totalMinutes)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink-muted">
                      <Flame className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                      {t('difficulty.label')}
                    </dt>
                    <dd className="font-medium text-ink">{t(`difficulty.${recipe.difficulty}`)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-ink-muted">
                      <Users className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                      {t('recipe.servings')}
                    </dt>
                    <dd className="font-medium text-ink">
                      {recipe.baseServings} {t('recipe.servingsUnit')}
                    </dd>
                  </div>
                  {region ? (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-ink-muted">{t('regions.regionLabel')}</dt>
                      <dd className="font-medium text-ink">
                        <Link to={`/regions/${region.slug}`} className="underline-offset-4 hover:text-burgundy hover:underline">
                          {L(region.name)}
                        </Link>
                      </dd>
                    </div>
                  ) : null}
                </dl>

                <div className="mt-5 grid gap-2.5 border-t border-line pt-5">
                  <Button variant={isFavorite ? 'secondary' : 'outline'} onClick={() => void toggleFavorite(recipe.id)} fullWidth>
                    <Heart className={cn('h-4 w-4', isFavorite && 'fill-current')} aria-hidden="true" />
                    {isFavorite ? t('recipe.favoriteRemove') : t('recipe.favoriteAdd')}
                  </Button>
                  <Button variant="ghost" onClick={() => void handleShare()} fullWidth>
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    {t('recipe.share')}
                  </Button>
                </div>
              </div>

              <div className="rounded-sm border border-line bg-ivory-200/70 p-6">
                <Bookmark className="h-5 w-5 text-burgundy" aria-hidden="true" />
                <h2 className="mt-3 font-display text-[22px] leading-snug">{t('recipe.ingredients')}</h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{t('recipe.ingredientsNote', { base: recipe.baseServings })}</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => void handleAddToList()} loading={addingToList} fullWidth>
                  <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                  {t('recipe.addToShoppingList')}
                </Button>
              </div>

              <Link
                to="/ai-chef"
                className="group flex items-center gap-3 rounded-sm border border-ink bg-ink px-5 py-4 text-ivory-50 transition-colors hover:bg-ink-soft"
              >
                <Sparkles className="h-5 w-5 shrink-0 text-[#E3B98F]" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block font-display text-[19px] font-semibold leading-tight">{t('nav.aiChef')}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-ivory-300">{t('home.aiModeATitle')}</span>
                </span>
              </Link>
            </div>
          </aside>
        </div>
      </Container>

      {/* ------------------------------ Related ----------------------------- */}
      {related.length > 0 ? (
        <section className="border-t border-line bg-ivory-200/50 py-12 sm:py-16">
          <Container>
            <Ornament className="mb-8 max-w-[160px]" />
            <SectionHeading
              kicker={t('recipe.related')}
              title={t('recipe.related')}
              subtitle={t('recipe.relatedSubtitle')}
              action={
                <ButtonLink to="/recipes" variant="outline" size="sm">
                  {t('recipe.backToRecipes')}
                </ButtonLink>
              }
            />
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <RecipeCard
                  key={item.id}
                  recipe={item}
                  favorite={favoriteIds.has(item.id)}
                  onToggleFavorite={() => void toggleFavorite(item.id)}
                />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </article>
  );
}

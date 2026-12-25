import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Category, DietaryTag, Difficulty, Region, Season } from '@/types';
import { DEFAULT_PAGE_SIZE, listCategories, listRegions, queryRecipes } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useFavorites } from '@/hooks/useFavorites';
import { Container } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Form';
import { EmptyState, ErrorState, RecipeCardSkeleton } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { RecipeCard } from '@/components/recipe/RecipeCard';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const DIETS: DietaryTag[] = ['vegetarian', 'vegan', 'gluten_free', 'dairy_free'];
const SEASONS: Season[] = ['winter', 'spring', 'summer', 'autumn'];
const TIMES = [30, 60, 120] as const;
const SORTS = ['popular', 'newest', 'rating', 'quickest'] as const;

interface FilterState {
  q: string;
  region: string;
  category: string;
  difficulty: Difficulty | '';
  time: string;
  diet: DietaryTag | '';
  season: Season | '';
  sort: (typeof SORTS)[number] | '';
  page: number;
}

export default function RecipesPage() {
  const { t, L } = useLocale();
  const { favoriteIds, toggle } = useFavorites();
  const [searchParams, setSearchParams] = useSearchParams();
  const resultsRef = useRef<HTMLDivElement>(null);

  const filters: FilterState = useMemo(() => {
    const difficulty = searchParams.get('difficulty');
    const diet = searchParams.get('diet');
    const season = searchParams.get('season');
    const sort = searchParams.get('sort');
    const pageNumber = Number(searchParams.get('page'));
    return {
      q: searchParams.get('q') ?? '',
      region: searchParams.get('region') ?? '',
      category: searchParams.get('category') ?? '',
      difficulty: DIFFICULTIES.includes(difficulty as Difficulty) ? (difficulty as Difficulty) : '',
      time: TIMES.map(String).includes(searchParams.get('time') ?? '') ? (searchParams.get('time') as string) : '',
      diet: DIETS.includes(diet as DietaryTag) ? (diet as DietaryTag) : '',
      season: SEASONS.includes(season as Season) ? (season as Season) : '',
      sort: (SORTS as readonly string[]).includes(sort ?? '') ? (sort as (typeof SORTS)[number]) : '',
      page: Number.isFinite(pageNumber) && pageNumber >= 1 ? Math.floor(pageNumber) : 1,
    };
  }, [searchParams]);

  const [regions, setRegions] = useState<Region[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchText, setSearchText] = useState(filters.q);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [result, setResult] = useState<{ items: Awaited<ReturnType<typeof queryRecipes>>['items']; total: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useSeo({
    title: t('recipes.title'),
    description: t('recipes.subtitle', { count: 10 }),
  });

  useEffect(() => {
    let active = true;
    Promise.all([listRegions(), listCategories()])
      .then(([regionList, categoryList]) => {
        if (!active) return;
        setRegions(regionList);
        setCategories(categoryList);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // Keep the search box in sync when the URL changes (back/forward, chips).
  useEffect(() => {
    setSearchText(filters.q);
  }, [filters.q]);

  // Debounced search: push the typed query into the URL after a short pause.
  useEffect(() => {
    if (searchText.trim() === filters.q) return;
    const timer = window.setTimeout(() => {
      updateParams({ q: searchText.trim() || null, page: null });
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    queryRecipes(
      {
        q: filters.q || undefined,
        region: filters.region || undefined,
        category: filters.category || undefined,
        difficulty: filters.difficulty || undefined,
        maxTime: filters.time ? Number(filters.time) : undefined,
        diet: filters.diet || undefined,
        season: filters.season || undefined,
        sort: filters.sort || 'popular',
      },
      { page: filters.page, pageSize: DEFAULT_PAGE_SIZE },
    )
      .then((response) => {
        if (!active) return;
        setResult({ items: response.items, total: response.total });
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters.q, filters.region, filters.category, filters.difficulty, filters.time, filters.diet, filters.season, filters.sort, filters.page, reloadKey]);

  function updateParams(patch: Record<string, string | null>) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        Object.entries(patch).forEach(([key, value]) => {
          if (value === null || value === '') next.delete(key);
          else next.set(key, value);
        });
        return next;
      },
      { replace: true },
    );
  }

  const setFilter = (key: Exclude<keyof FilterState, 'page' | 'q'>, value: string) => {
    updateParams({ [key]: value || null, page: null });
  };

  const clearAll = () => {
    setSearchText('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.q) activeChips.push({ key: 'q', label: `“${filters.q}”`, clear: () => { setSearchText(''); updateParams({ q: null, page: null }); } });
  if (filters.region) {
    const region = regions.find((item) => item.slug === filters.region);
    activeChips.push({ key: 'region', label: `${t('recipes.region')}: ${region ? L(region.name) : filters.region}`, clear: () => updateParams({ region: null, page: null }) });
  }
  if (filters.category) {
    const category = categories.find((item) => item.slug === filters.category);
    activeChips.push({ key: 'category', label: `${t('recipes.category')}: ${category ? L(category.name) : filters.category}`, clear: () => updateParams({ category: null, page: null }) });
  }
  if (filters.difficulty) activeChips.push({ key: 'difficulty', label: t(`difficulty.${filters.difficulty}`), clear: () => updateParams({ difficulty: null, page: null }) });
  if (filters.time) activeChips.push({ key: 'time', label: t(`recipes.time${filters.time}`), clear: () => updateParams({ time: null, page: null }) });
  if (filters.diet) activeChips.push({ key: 'diet', label: t(`dietary.${filters.diet}`), clear: () => updateParams({ diet: null, page: null }) });
  if (filters.season) activeChips.push({ key: 'season', label: t(`seasons.${filters.season}`), clear: () => updateParams({ season: null, page: null }) });
  if (filters.sort && filters.sort !== 'popular') activeChips.push({ key: 'sort', label: t(`recipes.sort${filters.sort.charAt(0).toUpperCase()}${filters.sort.slice(1)}`), clear: () => updateParams({ sort: null, page: null }) });

  const total = result?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));
  const from = total === 0 ? 0 : (filters.page - 1) * DEFAULT_PAGE_SIZE + 1;
  const to = Math.min(total, filters.page * DEFAULT_PAGE_SIZE);
  const activeFilterCount = activeChips.filter((chip) => chip.key !== 'q').length;

  const goToPage = (page: number) => {
    updateParams({ page: page <= 1 ? null : String(page) });
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const filterPanel = (
    <div className="space-y-5">
      <Field label={t('recipes.searchLabel')} htmlFor="recipes-search">
        <div className="relative">
          <Input
            id="recipes-search"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={t('recipes.searchPlaceholder')}
            autoComplete="off"
            className="pr-9"
          />
          {searchText ? (
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                updateParams({ q: null, page: null });
              }}
              aria-label={t('common.clear')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </Field>

      <Field label={t('recipes.region')} htmlFor="filter-region">
        <Select id="filter-region" value={filters.region} onChange={(event) => setFilter('region', event.target.value)}>
          <option value="">{t('recipes.allRegions')}</option>
          {regions.map((region) => (
            <option key={region.slug} value={region.slug}>
              {L(region.name)} ({region.recipeCount ?? 0})
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t('recipes.category')} htmlFor="filter-category">
        <Select id="filter-category" value={filters.category} onChange={(event) => setFilter('category', event.target.value)}>
          <option value="">{t('recipes.allCategories')}</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {L(category.name)} ({category.recipeCount ?? 0})
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t('recipes.difficulty')} htmlFor="filter-difficulty">
        <Select id="filter-difficulty" value={filters.difficulty} onChange={(event) => setFilter('difficulty', event.target.value)}>
          <option value="">{t('recipes.allDifficulties')}</option>
          {DIFFICULTIES.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {t(`difficulty.${difficulty}`)}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t('recipes.time')} htmlFor="filter-time">
        <Select id="filter-time" value={filters.time} onChange={(event) => setFilter('time', event.target.value)}>
          <option value="">{t('recipes.anyTime')}</option>
          {TIMES.map((minutes) => (
            <option key={minutes} value={String(minutes)}>
              {t(`recipes.time${minutes}`)}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t('recipes.diet')} htmlFor="filter-diet">
        <Select id="filter-diet" value={filters.diet} onChange={(event) => setFilter('diet', event.target.value)}>
          <option value="">{t('recipes.anyDiet')}</option>
          {DIETS.map((diet) => (
            <option key={diet} value={diet}>
              {t(`dietary.${diet}`)}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t('recipes.season')} htmlFor="filter-season">
        <Select id="filter-season" value={filters.season} onChange={(event) => setFilter('season', event.target.value)}>
          <option value="">{t('common.any')}</option>
          {SEASONS.map((season) => (
            <option key={season} value={season}>
              {t(`seasons.${season}`)}
            </option>
          ))}
        </Select>
      </Field>

      {activeFilterCount > 0 || filters.q ? (
        <Button variant="outline" size="sm" fullWidth onClick={clearAll}>
          {t('recipes.clearFilters')}
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="border-b border-line bg-ivory">
      {/* Page header */}
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-10 sm:py-14">
          <p className="kicker">{t('recipes.kicker')}</p>
          <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[38px] leading-[1.05] sm:text-[50px]">{t('recipes.title')}</h1>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{t('recipes.subtitle', { count: result ? total : 10 })}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="recipes-sort" className="text-[13px] font-medium text-ink-muted">
                {t('recipes.sort')}
              </label>
              <Select
                id="recipes-sort"
                value={filters.sort || 'popular'}
                onChange={(event) => updateParams({ sort: event.target.value === 'popular' ? null : event.target.value, page: null })}
                wrapperClassName="w-full sm:w-52"
              >
                <option value="popular">{t('recipes.sortPopular')}</option>
                <option value="newest">{t('recipes.sortNewest')}</option>
                <option value="rating">{t('recipes.sortRating')}</option>
                <option value="quickest">{t('recipes.sortQuickest')}</option>
              </Select>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Filters: desktop sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-sm border border-line bg-paper p-5">
              <h2 className="flex items-center gap-2 font-sans text-[12px] font-semibold uppercase tracking-editorial text-ink">
                <SlidersHorizontal className="h-4 w-4 text-burgundy" aria-hidden="true" />
                {t('recipes.filters')}
              </h2>
              <div className="mt-5">{filterPanel}</div>
            </div>
          </aside>

          <div className="lg:col-span-9" ref={resultsRef}>
            {/* Mobile filter toggle */}
            <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMobileFiltersOpen((open) => !open)}
                aria-expanded={mobileFiltersOpen}
                aria-controls="mobile-filters"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                {activeFilterCount > 0 ? t('recipes.filtersCount', { count: activeFilterCount }) : t('recipes.filters')}
              </Button>
              {loading ? <span className="text-xs text-ink-muted">{t('common.loading')}</span> : null}
            </div>
            {mobileFiltersOpen ? (
              <div id="mobile-filters" className="mb-6 rounded-sm border border-line bg-paper p-5 lg:hidden">
                {filterPanel}
              </div>
            ) : null}

            {/* Active chips + count */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13.5px] text-ink-muted" aria-live="polite">
                {loading && !result ? t('common.loading') : t('recipes.showing', { from, to, total })}
              </p>
              {activeChips.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.clear}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 py-1 text-[12.5px] text-ink-soft transition-colors hover:border-burgundy hover:text-burgundy"
                    >
                      {chip.label}
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">{t('common.remove')}</span>
                    </button>
                  ))}
                  <button type="button" onClick={clearAll} className="text-[12.5px] font-medium text-burgundy underline-offset-4 hover:underline">
                    {t('recipes.clearFilters')}
                  </button>
                </div>
              ) : null}
            </div>

            {error ? (
              <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />
            ) : loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-live="polite">
                {Array.from({ length: 6 }).map((_, index) => (
                  <RecipeCardSkeleton key={index} />
                ))}
              </div>
            ) : result && result.items.length > 0 ? (
              <>
                <div className={cn('grid gap-6 sm:grid-cols-2 xl:grid-cols-3', loading && 'opacity-60 transition-opacity')}>
                  {result.items.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      favorite={favoriteIds.has(recipe.id)}
                      onToggleFavorite={() => void toggle(recipe.id)}
                    />
                  ))}
                </div>
                <div className="mt-10">
                  <Pagination page={filters.page} pageCount={pageCount} onChange={goToPage} />
                </div>
              </>
            ) : (
              <EmptyState
                artwork="generic"
                title={t('recipes.emptyTitle')}
                body={t('recipes.emptyBody')}
                action={
                  <ButtonLink to="/ai-chef" size="sm">
                    {t('recipes.emptyCta')}
                  </ButtonLink>
                }
                secondaryAction={
                  activeChips.length > 0 ? (
                    <Button variant="outline" size="sm" onClick={clearAll}>
                      {t('recipes.clearFilters')}
                    </Button>
                  ) : undefined
                }
              />
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

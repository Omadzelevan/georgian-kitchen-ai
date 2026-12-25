import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ExternalLink,
  FilePlus2,
  Pencil,
  RotateCcw,
  Search,
  Send,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { Recipe, RecipeStatus } from '@/types';
import { adminListRecipes, deleteRecipe, updateRecipeStatus } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { getCategoryBySlug } from '@/data/categories';
import { getRegionBySlug } from '@/data/regions';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/context/ToastContext';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';

const STATUS_TONE: Record<RecipeStatus, BadgeTone> = {
  published: 'olive',
  draft: 'gold',
  archived: 'neutral',
};

export default function AdminRecipesPage() {
  const { t, L, shortDate } = useLocale();
  const toast = useToast();

  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RecipeStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  useSeo({ title: t('admin.recipesTitle'), noindex: true });

  useEffect(() => {
    let active = true;
    setError(null);
    adminListRecipes()
      .then((list) => {
        if (active) setRecipes(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    if (!recipes) return [];
    const query = search.trim().toLowerCase();
    return recipes.filter((recipe) => {
      if (statusFilter !== 'all' && recipe.status !== statusFilter) return false;
      if (!query) return true;
      return (
        recipe.title.ka.toLowerCase().includes(query) ||
        recipe.title.en.toLowerCase().includes(query) ||
        recipe.slug.toLowerCase().includes(query)
      );
    });
  }, [recipes, search, statusFilter]);

  const statusLabel = (status: RecipeStatus) =>
    status === 'published' ? t('admin.statusPublished') : status === 'draft' ? t('admin.statusDraft') : t('admin.statusArchived');

  const replaceRecipe = useCallback((updated: Recipe) => {
    setRecipes((current) => (current ? current.map((recipe) => (recipe.id === updated.id ? updated : recipe)) : current));
  }, []);

  const changeStatus = async (recipe: Recipe, status: RecipeStatus) => {
    setBusyId(recipe.id);
    try {
      const updated = await updateRecipeStatus(recipe.id, status);
      replaceRecipe(updated);
      toast.success(
        status === 'published'
          ? t('admin.recipePublished')
          : status === 'archived'
            ? t('admin.recipeArchived')
            : t('admin.recipeUnpublished'),
      );
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (recipe: Recipe) => {
    if (!window.confirm(t('admin.deleteRecipeConfirm', { title: L(recipe.title) }))) return;
    setBusyId(recipe.id);
    try {
      await deleteRecipe(recipe.id);
      setRecipes((current) => (current ? current.filter((item) => item.id !== recipe.id) : current));
      toast.success(t('admin.recipeDeleted'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />;

  const counts = {
    all: recipes?.length ?? 0,
    published: recipes?.filter((recipe) => recipe.status === 'published').length ?? 0,
    draft: recipes?.filter((recipe) => recipe.status === 'draft').length ?? 0,
    archived: recipes?.filter((recipe) => recipe.status === 'archived').length ?? 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[28px] leading-tight">{t('admin.recipesTitle')}</h2>
          <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink-muted">{t('admin.recipesSubtitle')}</p>
        </div>
        <ButtonLink to="/admin/recipes/new" className="self-start sm:self-auto">
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          {t('admin.newRecipe')}
        </ButtonLink>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-sm border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <label htmlFor="admin-recipes-search" className="sr-only">
            {t('admin.searchRecipes')}
          </label>
          <Input
            id="admin-recipes-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('admin.searchRecipes')}
            className="pl-10"
            autoComplete="off"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('common.status')}>
          {(['all', 'published', 'draft', 'archived'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              aria-pressed={statusFilter === key}
              className={
                statusFilter === key
                  ? 'rounded-sm border border-ink bg-ink px-3 py-1.5 text-[12.5px] font-medium text-ivory-50'
                  : 'rounded-sm border border-line bg-ivory-50 px-3 py-1.5 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink'
              }
            >
              {key === 'all' ? t('admin.filterAll') : statusLabel(key)} ({counts[key]})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {!recipes ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          artwork="generic"
          title={t('admin.noRecipes')}
          action={
            <ButtonLink to="/admin/recipes/new" size="sm">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              {t('admin.newRecipe')}
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-sm border border-line bg-paper">
          <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line bg-ivory-100 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                <th scope="col" className="px-4 py-3">{t('admin.tableTitle')}</th>
                <th scope="col" className="px-4 py-3">{t('admin.tableStatus')}</th>
                <th scope="col" className="px-4 py-3">{t('admin.tableRegion')}</th>
                <th scope="col" className="px-4 py-3">{t('admin.tableCategory')}</th>
                <th scope="col" className="px-4 py-3">{t('admin.tableUpdated')}</th>
                <th scope="col" className="px-4 py-3 text-right">{t('admin.tableActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {filtered.map((recipe) => {
                const region = getRegionBySlug(recipe.regionSlug);
                const category = getCategoryBySlug(recipe.categorySlug);
                const busy = busyId === recipe.id;
                return (
                  <tr key={recipe.id} className="align-middle hover:bg-ivory-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{L(recipe.title) || recipe.title.ka || recipe.title.en || '—'}</p>
                      <p className="mt-0.5 font-mono text-[12px] text-ink-muted">/{recipe.slug}</p>
                      {recipe.isSample ? (
                        <span className="mt-1 inline-block text-[11px] uppercase tracking-[0.08em] text-ink-faint">{t('recipe.sampleBadge')}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={STATUS_TONE[recipe.status]}>{statusLabel(recipe.status)}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-ink-soft">{region ? L(region.name) : recipe.regionSlug}</td>
                    <td className="px-4 py-3.5 text-ink-soft">{category ? L(category.name) : recipe.categorySlug}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-ink-muted">{shortDate(recipe.updatedAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        {recipe.status === 'published' ? (
                          <Link
                            to={`/recipes/${recipe.slug}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-[12.5px] font-medium text-ink-soft transition-colors hover:bg-ivory-200 hover:text-ink"
                            title={t('admin.view')}
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('admin.view')}
                          </Link>
                        ) : null}
                        <Link
                          to={`/admin/recipes/${recipe.id}/edit`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-[12.5px] font-medium text-ink-soft transition-colors hover:bg-ivory-200 hover:text-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('admin.edit')}
                        </Link>
                        {recipe.status !== 'published' ? (
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void changeStatus(recipe, 'published')} className="h-8 px-2.5 text-[12.5px] text-olive-dark hover:bg-olive-tint">
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('admin.publish')}
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void changeStatus(recipe, 'draft')} className="h-8 px-2.5 text-[12.5px]">
                            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('admin.unpublish')}
                          </Button>
                        )}
                        {recipe.status === 'archived' ? (
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void changeStatus(recipe, 'draft')} className="h-8 px-2.5 text-[12.5px]">
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('admin.restoreDraft')}
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void changeStatus(recipe, 'archived')} className="h-8 px-2.5 text-[12.5px]">
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('admin.archive')}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => void handleDelete(recipe)}
                          className="h-8 px-2.5 text-[12.5px] text-burgundy hover:bg-burgundy-tint hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('admin.deleteRecipe')}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

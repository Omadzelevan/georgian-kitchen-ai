import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Download,
  ListPlus,
  Pencil,
  Plus,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import type { ShoppingList, ShoppingListItem, Unit } from '@/types';
import {
  addShoppingItems,
  clearCheckedItems,
  createShoppingList,
  deleteShoppingItem,
  deleteShoppingList,
  listShoppingLists,
  renameShoppingList,
  updateShoppingItem,
} from '@/lib/api/shopping';
import { getRecipesBySlugs } from '@/lib/api/catalog';
import { describeError } from '@/lib/errors';
import { cn, downloadTextFile, slugify } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Container } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Field, Input, Select } from '@/components/ui/Form';
import { EmptyState, ErrorState, PageLoader, Skeleton } from '@/components/ui/Feedback';
import { Modal } from '@/components/ui/Modal';

const UNITS: Unit[] = ['g', 'kg', 'ml', 'l', 'piece', 'clove', 'tbsp', 'tsp', 'pinch', 'bunch', 'sprig', 'cup', 'to_taste'];

function parseQty(raw: string): number | null | 'invalid' {
  const clean = raw.trim().replace(',', '.');
  if (!clean) return null;
  const value = Number(clean);
  if (Number.isNaN(value) || value < 0 || value > 100000) return 'invalid';
  return Math.round(value * 100) / 100;
}

function formatQty(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
}

interface ListDialogState {
  mode: 'create' | 'rename';
  listId?: string;
  value: string;
}

export default function ShoppingListPage() {
  const { t, L, locale } = useLocale();
  const { user } = useAuth();
  const toast = useToast();

  const [lists, setLists] = useState<ShoppingList[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  const [dialog, setDialog] = useState<ListDialogState | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [itemUnit, setItemUnit] = useState<string>('');
  const [itemError, setItemError] = useState<string | null>(null);
  const [addingItem, setAddingItem] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editQty, setEditQty] = useState('');
  const [editUnit, setEditUnit] = useState<string>('');
  const [editError, setEditError] = useState<string | null>(null);

  const [recipeNames, setRecipeNames] = useState<Record<string, string>>({});
  const dialogInputRef = useRef<HTMLInputElement>(null);

  useSeo({ title: t('shopping.title'), description: t('shopping.subtitle'), noindex: true });

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setError(null);
    listShoppingLists(userId)
      .then((loaded) => {
        if (!active) return;
        setLists(loaded);
        setActiveId((current) => {
          if (current && loaded.some((list) => list.id === current)) return current;
          return loaded[0]?.id ?? null;
        });
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [userId, reloadKey]);

  const activeList = useMemo(() => lists?.find((list) => list.id === activeId) ?? null, [lists, activeId]);

  // Resolve recipe titles for "From <recipe>" labels and the text export.
  const recipeSlugsKey = useMemo(() => {
    const slugs = new Set<string>();
    lists?.forEach((list) => list.items.forEach((item) => item.recipeSlug && slugs.add(item.recipeSlug)));
    return Array.from(slugs).sort().join(',');
  }, [lists]);

  useEffect(() => {
    if (!recipeSlugsKey) return;
    let active = true;
    const missing = recipeSlugsKey.split(',').filter((slug) => !(slug in recipeNames));
    if (missing.length === 0) return;
    getRecipesBySlugs(missing)
      .then((recipes) => {
        if (!active) return;
        setRecipeNames((current) => {
          const next = { ...current };
          for (const recipe of recipes) next[recipe.slug] = L(recipe.title);
          return next;
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeSlugsKey, locale]);

  const replaceList = useCallback((updated: ShoppingList) => {
    setLists((current) => (current ? current.map((list) => (list.id === updated.id ? updated : list)) : current));
  }, []);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  /* ------------------------------- list CRUD ------------------------------- */

  const openCreateDialog = () => {
    setDialogError(null);
    setDialog({ mode: 'create', value: '' });
    window.setTimeout(() => dialogInputRef.current?.focus(), 40);
  };

  const openRenameDialog = (list: ShoppingList) => {
    setDialogError(null);
    setDialog({ mode: 'rename', listId: list.id, value: list.title });
    window.setTimeout(() => dialogInputRef.current?.focus(), 40);
  };

  const closeDialog = () => {
    setDialog(null);
    setDialogError(null);
  };

  const submitDialog = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!dialog || !userId) return;
    const clean = dialog.value.trim();
    if (!clean) {
      setDialogError(t('validation.listName'));
      return;
    }
    if (clean.length > 60) {
      setDialogError(t('validation.listName'));
      return;
    }
    setBusy('dialog');
    try {
      if (dialog.mode === 'create') {
        const created = await createShoppingList(userId, clean);
        setLists((current) => [...(current ?? []), created]);
        setActiveId(created.id);
        toast.success(t('shopping.listCreated'));
      } else if (dialog.listId) {
        await renameShoppingList(userId, dialog.listId, clean);
        setLists((current) => (current ? current.map((list) => (list.id === dialog.listId ? { ...list, title: clean } : list)) : current));
        toast.success(t('shopping.itemUpdated'));
      }
      closeDialog();
    } catch (err) {
      setDialogError(describeError(t, err));
    } finally {
      setBusy(null);
    }
  };

  const handleDeleteList = async (list: ShoppingList) => {
    if (!userId) return;
    if (!window.confirm(t('shopping.deleteListConfirm', { name: list.title }))) return;
    setBusy(`delete-list-${list.id}`);
    try {
      await deleteShoppingList(userId, list.id);
      const remaining = (lists ?? []).filter((entry) => entry.id !== list.id);
      setLists(remaining);
      if (activeId === list.id) setActiveId(remaining[0]?.id ?? null);
      toast.success(t('shopping.listDeleted'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setBusy(null);
    }
  };

  /* -------------------------------- item CRUD ------------------------------ */

  const handleAddItem = async (event: FormEvent) => {
    event.preventDefault();
    if (!userId || !activeList) return;
    const clean = itemName.trim();
    if (!clean) {
      setItemError(t('validation.required'));
      return;
    }
    const qty = parseQty(itemQty);
    if (qty === 'invalid') {
      setItemError(t('validation.quantity'));
      return;
    }
    const unit = itemUnit ? (itemUnit as Unit) : null;
    setItemError(null);
    setAddingItem(true);
    try {
      const updated = await addShoppingItems(userId, activeList.id, [
        {
          name: { ka: clean, en: clean },
          quantity: unit === 'to_taste' ? null : qty,
          unit,
          recipeSlug: null,
        },
      ]);
      replaceList(updated);
      setItemName('');
      setItemQty('');
      toast.success(t('shopping.itemAdded'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setAddingItem(false);
    }
  };

  const handleToggleItem = async (item: ShoppingListItem) => {
    if (!userId || !activeList) return;
    // Optimistic flip for a snappy checkbox.
    replaceList({
      ...activeList,
      items: activeList.items.map((entry) => (entry.id === item.id ? { ...entry, checked: !entry.checked } : entry)),
    });
    try {
      const updated = await updateShoppingItem(userId, activeList.id, item.id, { checked: !item.checked });
      replaceList(updated);
    } catch (err) {
      replaceList(activeList);
      toast.error(describeError(t, err));
    }
  };

  const startEdit = (item: ShoppingListItem) => {
    setEditingId(item.id);
    setEditName(L(item.name));
    setEditQty(item.quantity !== null ? formatQty(item.quantity) : '');
    setEditUnit(item.unit ?? '');
    setEditError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError(null);
  };

  const saveEdit = async (item: ShoppingListItem) => {
    if (!userId || !activeList) return;
    const clean = editName.trim();
    if (!clean) {
      setEditError(t('validation.required'));
      return;
    }
    const qty = parseQty(editQty);
    if (qty === 'invalid') {
      setEditError(t('validation.quantity'));
      return;
    }
    const unit = editUnit ? (editUnit as Unit) : null;
    setBusy(`save-${item.id}`);
    try {
      const updated = await updateShoppingItem(userId, activeList.id, item.id, {
        name: clean,
        quantity: unit === 'to_taste' ? null : qty,
        unit,
      });
      replaceList(updated);
      setEditingId(null);
      setEditError(null);
      toast.success(t('shopping.itemUpdated'));
    } catch (err) {
      setEditError(describeError(t, err));
    } finally {
      setBusy(null);
    }
  };

  const handleDeleteItem = async (item: ShoppingListItem) => {
    if (!userId || !activeList) return;
    setBusy(`delete-${item.id}`);
    try {
      const updated = await deleteShoppingItem(userId, activeList.id, item.id);
      replaceList(updated);
      if (editingId === item.id) setEditingId(null);
      toast.success(t('shopping.itemRemoved'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setBusy(null);
    }
  };

  const handleClearChecked = async () => {
    if (!userId || !activeList) return;
    setBusy('clear-checked');
    try {
      const updated = await clearCheckedItems(userId, activeList.id);
      replaceList(updated);
      toast.success(t('shopping.checkedCleared'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setBusy(null);
    }
  };

  const handleExport = () => {
    if (!activeList) return;
    const lines: string[] = [activeList.title, '='.repeat(Math.max(6, activeList.title.length)), ''];
    for (const item of activeList.items) {
      const name = L(item.name);
      const qtyText =
        item.unit === 'to_taste'
          ? t('units.to_taste')
          : [item.quantity !== null ? formatQty(item.quantity) : '', item.unit ? t(`units.${item.unit}`) : '']
              .filter(Boolean)
              .join(' ');
      const origin = item.recipeSlug && recipeNames[item.recipeSlug] ? ` — ${t('shopping.fromRecipe', { recipe: recipeNames[item.recipeSlug] })}` : '';
      lines.push(`${item.checked ? '[x]' : '[ ]'} ${name}${qtyText ? ` — ${qtyText}` : ''}${origin}`);
    }
    const filename = `${slugify(activeList.title) || 'shopping-list'}.txt`;
    downloadTextFile(filename, `${lines.join('\n')}\n`);
    toast.success(t('shopping.exported'));
  };

  /* --------------------------------- render -------------------------------- */

  if (error) {
    return (
      <Container className="py-20">
        <ErrorState message={describeError(t, error)} onRetry={refresh} />
      </Container>
    );
  }

  if (lists === null) return <PageLoader label={t('common.loading')} />;

  const totalItems = activeList?.items.length ?? 0;
  const boughtItems = activeList?.items.filter((item) => item.checked).length ?? 0;
  const remainingItems = totalItems - boughtItems;
  const progress = totalItems > 0 ? Math.round((boughtItems / totalItems) * 100) : 0;

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-10 sm:py-14">
          <p className="kicker">{t('shopping.kicker')}</p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[38px] leading-[1.05] sm:text-[50px]">{t('shopping.title')}</h1>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{t('shopping.subtitle')}</p>
            </div>
            <ButtonLink to="/recipes" variant="outline" size="sm">
              {t('recipe.backToRecipes')}
            </ButtonLink>
          </div>
        </Container>
      </section>

      <Container className="py-8 sm:py-10">
        {lists.length === 0 && !activeList ? (
          <EmptyState
            artwork="khachapuri-round"
            title={t('shopping.noLists')}
            body={t('shopping.emptyListBody')}
            action={
              <Button size="sm" onClick={openCreateDialog}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t('shopping.newList')}
              </Button>
            }
            secondaryAction={
              <ButtonLink to="/recipes" variant="outline" size="sm">
                {t('recipe.backToRecipes')}
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Lists sidebar */}
            <aside className="lg:col-span-3">
              <div className="rounded-sm border border-line bg-paper p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-ink-muted">{t('shopping.listsLabel')}</h2>
                  <Button variant="outline" size="sm" onClick={openCreateDialog}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('shopping.newList')}
                  </Button>
                </div>
                <ul className="mt-4 space-y-1.5">
                  {lists.map((list) => {
                    const selected = list.id === activeId;
                    return (
                      <li key={list.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveId(list.id);
                            cancelEdit();
                          }}
                          aria-current={selected ? 'true' : undefined}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-sm border px-3 py-2.5 text-left text-[14px] font-medium transition-colors',
                            selected
                              ? 'border-ink bg-ink text-ivory-50'
                              : 'border-transparent text-ink-soft hover:border-line hover:bg-ivory-100',
                          )}
                        >
                          <span className="truncate">{list.title}</span>
                          <span
                            className={cn(
                              'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                              selected ? 'bg-ivory-50/15 text-ivory-100' : 'bg-ivory-200 text-ink-muted',
                            )}
                          >
                            {list.items.length}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <p className="mt-4 px-1 text-[12.5px] leading-relaxed text-ink-muted">{t('shopping.addManualNote')}</p>
            </aside>

            {/* Active list */}
            <div className="lg:col-span-9">
              {activeList ? (
                <div className="rounded-sm border border-line bg-paper">
                  {/* List header */}
                  <div className="border-b border-line px-5 py-5 sm:px-7">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">{activeList.title}</h2>
                        <p className="mt-2 text-[13px] text-ink-muted" aria-live="polite">
                          {totalItems === 0 ? t('shopping.emptyListTitle') : t('shopping.checkedCount', { checked: boughtItems, total: totalItems })}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => openRenameDialog(activeList)} aria-label={t('shopping.renameList')}>
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('common.edit')}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleExport} disabled={totalItems === 0}>
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('shopping.exportList')}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleDeleteList(activeList)}
                          loading={busy === `delete-list-${activeList.id}`}
                          className="text-burgundy hover:bg-burgundy-tint hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('shopping.deleteList')}
                        </Button>
                      </div>
                    </div>

                    {totalItems > 0 ? (
                      <div className="mt-4">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-ivory-300" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={t('shopping.checkedCount', { checked: boughtItems, total: totalItems })}>
                          <div className="h-full rounded-full bg-olive transition-[width] duration-300" style={{ width: `${progress}%` }} />
                        </div>
                        {remainingItems === 0 ? (
                          <p className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-olive-dark">
                            <Check className="h-4 w-4" aria-hidden="true" />
                            {t('shopping.allDone')}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {/* Add item form */}
                  <form onSubmit={(event) => void handleAddItem(event)} className="border-b border-line bg-ivory-50 px-5 py-5 sm:px-7">
                    <p className="field-label">{t('shopping.addItem')}</p>
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_110px_150px_auto] sm:items-start">
                      <div>
                        <label htmlFor="new-item-name" className="sr-only">
                          {t('shopping.itemName')}
                        </label>
                        <Input
                          id="new-item-name"
                          value={itemName}
                          onChange={(event) => {
                            setItemName(event.target.value);
                            if (itemError) setItemError(null);
                          }}
                          placeholder={t('shopping.itemNamePlaceholder')}
                          invalid={Boolean(itemError) && !itemName.trim()}
                          maxLength={120}
                          autoComplete="off"
                        />
                      </div>
                      <div>
                        <label htmlFor="new-item-qty" className="sr-only">
                          {t('shopping.quantity')}
                        </label>
                        <Input
                          id="new-item-qty"
                          value={itemQty}
                          onChange={(event) => {
                            setItemQty(event.target.value);
                            if (itemError) setItemError(null);
                          }}
                          placeholder={t('shopping.quantityPlaceholder')}
                          inputMode="decimal"
                          disabled={itemUnit === 'to_taste'}
                          invalid={itemError === t('validation.quantity')}
                          autoComplete="off"
                        />
                      </div>
                      <div>
                        <label htmlFor="new-item-unit" className="sr-only">
                          {t('shopping.unit')}
                        </label>
                        <Select id="new-item-unit" value={itemUnit} onChange={(event) => setItemUnit(event.target.value)}>
                          <option value="">{t('shopping.noUnit')}</option>
                          {UNITS.map((unit) => (
                            <option key={unit} value={unit}>
                              {t(`units.${unit}`)}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <Button type="submit" loading={addingItem} className="sm:w-auto">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t('shopping.addItemSubmit')}
                      </Button>
                    </div>
                    {itemError ? (
                      <p role="alert" className="mt-2 text-[13px] font-medium text-burgundy">
                        {itemError}
                      </p>
                    ) : null}
                  </form>

                  {/* Items */}
                  {totalItems === 0 ? (
                    <div className="px-5 py-12 text-center sm:px-7">
                      <ShoppingBasket className="mx-auto h-8 w-8 text-ink-faint" aria-hidden="true" />
                      <h3 className="mt-3 text-[24px] leading-tight">{t('shopping.emptyListTitle')}</h3>
                      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">{t('shopping.emptyListBody')}</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-line/70">
                      {activeList.items.map((item) => {
                        const isEditing = editingId === item.id;
                        const name = L(item.name);
                        return (
                          <li key={item.id} className={cn('px-5 py-3 sm:px-7', item.checked && !isEditing && 'bg-ivory-100/60')}>
                            {isEditing ? (
                              <div>
                                <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_100px_140px_auto] sm:items-center">
                                  <div>
                                    <label htmlFor={`edit-name-${item.id}`} className="sr-only">
                                      {t('shopping.itemName')}
                                    </label>
                                    <Input
                                      id={`edit-name-${item.id}`}
                                      value={editName}
                                      onChange={(event) => setEditName(event.target.value)}
                                      invalid={Boolean(editError) && !editName.trim()}
                                      maxLength={120}
                                      autoFocus
                                    />
                                  </div>
                                  <div>
                                    <label htmlFor={`edit-qty-${item.id}`} className="sr-only">
                                      {t('shopping.quantity')}
                                    </label>
                                    <Input
                                      id={`edit-qty-${item.id}`}
                                      value={editQty}
                                      onChange={(event) => setEditQty(event.target.value)}
                                      placeholder={t('shopping.quantityPlaceholder')}
                                      inputMode="decimal"
                                      disabled={editUnit === 'to_taste'}
                                      invalid={editError === t('validation.quantity')}
                                    />
                                  </div>
                                  <div>
                                    <label htmlFor={`edit-unit-${item.id}`} className="sr-only">
                                      {t('shopping.unit')}
                                    </label>
                                    <Select id={`edit-unit-${item.id}`} value={editUnit} onChange={(event) => setEditUnit(event.target.value)}>
                                      <option value="">{t('shopping.noUnit')}</option>
                                      {UNITS.map((unit) => (
                                        <option key={unit} value={unit}>
                                          {t(`units.${unit}`)}
                                        </option>
                                      ))}
                                    </Select>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button size="sm" loading={busy === `save-${item.id}`} onClick={() => void saveEdit(item)}>
                                      {t('common.save')}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={cancelEdit}>
                                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                                      {t('common.cancel')}
                                    </Button>
                                  </div>
                                </div>
                                {editError ? (
                                  <p role="alert" className="mt-2 text-[13px] font-medium text-burgundy">
                                    {editError}
                                  </p>
                                ) : null}
                              </div>
                            ) : (
                              <div className="flex items-start gap-3.5">
                                <input
                                  id={`item-${item.id}`}
                                  type="checkbox"
                                  className="checkbox-ink mt-1"
                                  checked={item.checked}
                                  onChange={() => void handleToggleItem(item)}
                                />
                                <label htmlFor={`item-${item.id}`} className="min-w-0 flex-1 cursor-pointer">
                                  <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                    <span
                                      className={cn(
                                        'text-[15.5px] font-medium transition-colors',
                                        item.checked ? 'text-ink-faint line-through' : 'text-ink',
                                      )}
                                    >
                                      {name}
                                    </span>
                                    {item.unit === 'to_taste' ? (
                                      <span className="text-[13px] italic text-ink-muted">{t('units.to_taste')}</span>
                                    ) : item.quantity !== null || item.unit ? (
                                      <span className={cn('text-[13.5px] tabular-nums', item.checked ? 'text-ink-faint line-through' : 'text-ink-muted')}>
                                        {item.quantity !== null ? formatQty(item.quantity) : ''}
                                        {item.unit ? ` ${t(`units.${item.unit}`)}` : ''}
                                      </span>
                                    ) : null}
                                  </span>
                                  {item.recipeSlug ? (
                                    <span className="mt-1 block text-[12.5px] text-ink-muted">
                                      {t('shopping.fromRecipe', { recipe: recipeNames[item.recipeSlug] ?? item.recipeSlug })}
                                    </span>
                                  ) : null}
                                </label>
                                <div className="flex shrink-0 items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => startEdit(item)}
                                    aria-label={`${t('common.edit')}: ${name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-ivory-200 hover:text-ink"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteItem(item)}
                                    disabled={busy === `delete-${item.id}`}
                                    aria-label={t('shopping.deleteItem', { name })}
                                    className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-burgundy-tint hover:text-burgundy disabled:opacity-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {/* Footer actions */}
                  {totalItems > 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-ivory-50 px-5 py-4 sm:px-7">
                      <div className="flex items-center gap-2">
                        <Badge tone={boughtItems > 0 ? 'olive' : 'neutral'}>
                          {t('shopping.checkedCount', { checked: boughtItems, total: totalItems })}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" onClick={handleClearChecked} loading={busy === 'clear-checked'} disabled={boughtItems === 0}>
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('shopping.clearChecked')}
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleExport}>
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('shopping.exportList')}
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <Skeleton className="h-64 w-full" />
              )}

              <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">
                <Link to="/recipes" className="font-medium text-burgundy underline-offset-4 hover:underline">
                  {t('recipe.backToRecipes')}
                </Link>
              </p>
            </div>
          </div>
        )}
      </Container>

      {/* Create / rename dialog */}
      <Modal
        open={dialog !== null}
        onClose={closeDialog}
        title={dialog?.mode === 'rename' ? t('shopping.renameList') : t('shopping.newListTitle')}
        size="sm"
      >
        <form
          onSubmit={(event) => {
            void submitDialog(event);
          }}
        >
          <Field
            label={t('shopping.listName')}
            htmlFor="list-dialog-input"
            error={dialogError}
            hint={t('shopping.addManualNote')}
          >
            <Input
              ref={dialogInputRef}
              id="list-dialog-input"
              value={dialog?.value ?? ''}
              onChange={(event) => {
                const value = event.target.value;
                setDialog((current) => (current ? { ...current, value } : current));
                if (dialogError) setDialogError(null);
              }}
              placeholder={t('shopping.listNamePlaceholder')}
              maxLength={60}
              invalid={Boolean(dialogError)}
              autoComplete="off"
              data-autofocus
            />
          </Field>
          <div className="mt-5 flex items-center justify-end gap-2.5">
            <Button variant="ghost" onClick={closeDialog}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={busy === 'dialog'}>
              {dialog?.mode === 'rename' ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {t('shopping.renameSave')}
                </>
              ) : (
                <>
                  <ListPlus className="h-4 w-4" aria-hidden="true" />
                  {t('shopping.createList')}
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

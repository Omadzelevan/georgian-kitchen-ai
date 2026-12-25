import type { Locale, ShoppingList, ShoppingListItem, Unit } from '@/types';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import * as demo from '@/lib/demoStore';

/** Shopping lists repository (authenticated users only — RLS scopes rows to their owner). */

export type NewShoppingItem = Omit<ShoppingListItem, 'id' | 'checked'>;

const DEFAULT_LIST_TITLES: Record<Locale, string> = {
  ka: 'ჩემი საყიდლების სია',
  en: 'My shopping list',
};

interface ItemRow {
  id: string;
  name_ka: string;
  name_en: string;
  quantity: number | string | null;
  unit: Unit | null;
  checked: boolean;
  recipe_slug: string | null;
  created_at?: string;
}

interface ListRow {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  shopping_list_items?: ItemRow[] | null;
}

function mapItemRow(row: ItemRow): ShoppingListItem {
  return {
    id: row.id,
    name: { ka: row.name_ka, en: row.name_en },
    quantity: row.quantity === null || row.quantity === undefined ? null : Number(row.quantity),
    unit: row.unit,
    checked: row.checked,
    recipeSlug: row.recipe_slug,
  };
}

function mapListRow(row: ListRow): ShoppingList {
  const items = (row.shopping_list_items ?? [])
    .slice()
    .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''))
    .map(mapItemRow);
  return { id: row.id, title: row.title, createdAt: row.created_at, updatedAt: row.updated_at, items };
}

/* ------------------------------ demo helpers ------------------------------ */

function readDemoLists(userId: string): ShoppingList[] {
  return demo.getDemoListsMap()[userId] ?? [];
}

function writeDemoLists(userId: string, lists: ShoppingList[]): void {
  const map = demo.getDemoListsMap();
  map[userId] = lists;
  demo.setDemoListsMap(map);
}

function touch(list: ShoppingList): ShoppingList {
  return { ...list, updatedAt: new Date().toISOString() };
}

/* -------------------------------- queries -------------------------------- */

export async function listShoppingLists(userId: string): Promise<ShoppingList[]> {
  if (!supabase) return readDemoLists(userId);
  const { data, error } = await supabase
    .from('shopping_lists')
    .select('*, shopping_list_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw toAppError(error.message);
  return ((data ?? []) as ListRow[]).map(mapListRow);
}

async function resolveDefaultTitle(userId: string, locale: Locale): Promise<string> {
  // Use the user's preferred list language when we can read the profile.
  if (supabase) {
    const { data } = await supabase.from('profiles').select('preferred_locale').eq('id', userId).maybeSingle();
    const preferred = (data as { preferred_locale?: Locale } | null)?.preferred_locale;
    if (preferred === 'ka' || preferred === 'en') return DEFAULT_LIST_TITLES[preferred];
  }
  return DEFAULT_LIST_TITLES[locale];
}

/** Return the user's first list, creating a default one when they have none yet. */
export async function ensureDefaultList(userId: string, locale: Locale): Promise<ShoppingList> {
  const lists = await listShoppingLists(userId);
  if (lists.length > 0) return lists[0];
  return createShoppingList(userId, await resolveDefaultTitle(userId, locale));
}

export async function createShoppingList(userId: string, title: string): Promise<ShoppingList> {
  const clean = title.trim();
  if (!clean) throw new AppError('validation');
  const now = new Date().toISOString();
  if (!supabase) {
    const lists = readDemoLists(userId);
    const created: ShoppingList = { id: demo.newId('list'), title: clean, createdAt: now, updatedAt: now, items: [] };
    lists.push(created);
    writeDemoLists(userId, lists);
    return created;
  }
  const { data, error } = await supabase
    .from('shopping_lists')
    .insert({ user_id: userId, title: clean })
    .select('*')
    .single();
  if (error) throw toAppError(error.message);
  return mapListRow({ ...(data as ListRow), shopping_list_items: [] });
}

export async function renameShoppingList(userId: string, listId: string, title: string): Promise<void> {
  const clean = title.trim();
  if (!clean) throw new AppError('validation');
  if (!supabase) {
    const lists = readDemoLists(userId);
    const target = lists.find((list) => list.id === listId);
    if (!target) throw new AppError('notFound');
    target.title = clean;
    writeDemoLists(userId, lists.map((list) => (list.id === listId ? touch(target) : list)));
    return;
  }
  const { error } = await supabase.from('shopping_lists').update({ title: clean, updated_at: new Date().toISOString() }).eq('id', listId).eq('user_id', userId);
  if (error) throw toAppError(error.message);
}

export async function deleteShoppingList(userId: string, listId: string): Promise<void> {
  if (!supabase) {
    const lists = readDemoLists(userId);
    writeDemoLists(userId, lists.filter((list) => list.id !== listId));
    return;
  }
  const { error } = await supabase.from('shopping_lists').delete().eq('id', listId).eq('user_id', userId);
  if (error) throw toAppError(error.message);
}

/* --------------------------------- items ---------------------------------- */

function sameUnit(a: Unit | null, b: Unit | null): boolean {
  return (a ?? null) === (b ?? null);
}

/** Add items to a list, merging quantities with matching unchecked entries. */
export async function addShoppingItems(userId: string, listId: string, items: NewShoppingItem[]): Promise<ShoppingList> {
  if (items.length === 0) throw new AppError('validation');

  if (!supabase) {
    const lists = readDemoLists(userId);
    const list = lists.find((entry) => entry.id === listId);
    if (!list) throw new AppError('notFound');
    for (const incoming of items) {
      const existing = list.items.find(
        (item) =>
          !item.checked &&
          item.name.ka === incoming.name.ka &&
          item.name.en === incoming.name.en &&
          sameUnit(item.unit, incoming.unit) &&
          (item.recipeSlug ?? null) === (incoming.recipeSlug ?? null),
      );
      if (existing && existing.quantity !== null && incoming.quantity !== null) {
        existing.quantity = Math.round((existing.quantity + incoming.quantity) * 100) / 100;
      } else {
        list.items.push({ ...incoming, id: demo.newId('item'), checked: false });
      }
    }
    const updated = touch(list);
    writeDemoLists(userId, lists.map((entry) => (entry.id === listId ? updated : entry)));
    return updated;
  }

  const client = supabase;
  const { data: existingRows, error: existingError } = await client.from('shopping_list_items').select('*').eq('list_id', listId);
  if (existingError) throw toAppError(existingError.message);
  const existing = ((existingRows ?? []) as ItemRow[]).map(mapItemRow);

  for (const incoming of items) {
    const match = existing.find(
      (item) =>
        !item.checked &&
        item.name.ka === incoming.name.ka &&
        item.name.en === incoming.name.en &&
        sameUnit(item.unit, incoming.unit) &&
        (item.recipeSlug ?? null) === (incoming.recipeSlug ?? null),
    );
    if (match && match.quantity !== null && incoming.quantity !== null) {
      const merged = Math.round((match.quantity + incoming.quantity) * 100) / 100;
      const { error } = await client.from('shopping_list_items').update({ quantity: merged }).eq('id', match.id);
      if (error) throw toAppError(error.message);
      match.quantity = merged;
      continue;
    }
    const { data, error } = await client
      .from('shopping_list_items')
      .insert({
        list_id: listId,
        user_id: userId,
        name_ka: incoming.name.ka,
        name_en: incoming.name.en,
        quantity: incoming.quantity,
        unit: incoming.unit,
        checked: false,
        recipe_slug: incoming.recipeSlug ?? null,
      })
      .select('*')
      .single();
    if (error) throw toAppError(error.message);
    existing.push(mapItemRow(data as ItemRow));
  }

  await client.from('shopping_lists').update({ updated_at: new Date().toISOString() }).eq('id', listId).eq('user_id', userId);
  const refreshed = await getShoppingList(listId);
  if (!refreshed) throw new AppError('notFound');
  return refreshed;
}

export async function getShoppingList(listId: string): Promise<ShoppingList | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('shopping_lists').select('*, shopping_list_items(*)').eq('id', listId).maybeSingle();
  if (error) throw toAppError(error.message);
  if (!data) return null;
  return mapListRow(data as ListRow);
}

export interface ShoppingItemPatch {
  checked?: boolean;
  name?: string;
  quantity?: number | null;
  unit?: Unit | null;
}

export async function updateShoppingItem(userId: string, listId: string, itemId: string, patch: ShoppingItemPatch): Promise<ShoppingList> {
  if (!supabase) {
    const lists = readDemoLists(userId);
    const list = lists.find((entry) => entry.id === listId);
    if (!list) throw new AppError('notFound');
    const item = list.items.find((entry) => entry.id === itemId);
    if (!item) throw new AppError('notFound');
    if (patch.checked !== undefined) item.checked = patch.checked;
    if (patch.name !== undefined) {
      const clean = patch.name.trim();
      if (!clean) throw new AppError('validation');
      item.name = { ka: clean, en: clean };
    }
    if (patch.quantity !== undefined) item.quantity = patch.quantity;
    if (patch.unit !== undefined) item.unit = patch.unit;
    const updated = touch(list);
    writeDemoLists(userId, lists.map((entry) => (entry.id === listId ? updated : entry)));
    return updated;
  }

  const update: Record<string, unknown> = {};
  if (patch.checked !== undefined) update.checked = patch.checked;
  if (patch.quantity !== undefined) update.quantity = patch.quantity;
  if (patch.unit !== undefined) update.unit = patch.unit;
  if (patch.name !== undefined) {
    const clean = patch.name.trim();
    if (!clean) throw new AppError('validation');
    update.name_ka = clean;
    update.name_en = clean;
  }
  const { error } = await supabase.from('shopping_list_items').update(update).eq('id', itemId).eq('list_id', listId);
  if (error) throw toAppError(error.message);
  await supabase.from('shopping_lists').update({ updated_at: new Date().toISOString() }).eq('id', listId).eq('user_id', userId);
  const refreshed = await getShoppingList(listId);
  if (!refreshed) throw new AppError('notFound');
  return refreshed;
}

export async function deleteShoppingItem(userId: string, listId: string, itemId: string): Promise<ShoppingList> {
  if (!supabase) {
    const lists = readDemoLists(userId);
    const list = lists.find((entry) => entry.id === listId);
    if (!list) throw new AppError('notFound');
    list.items = list.items.filter((item) => item.id !== itemId);
    const updated = touch(list);
    writeDemoLists(userId, lists.map((entry) => (entry.id === listId ? updated : entry)));
    return updated;
  }
  const { error } = await supabase.from('shopping_list_items').delete().eq('id', itemId).eq('list_id', listId);
  if (error) throw toAppError(error.message);
  const refreshed = await getShoppingList(listId);
  if (!refreshed) throw new AppError('notFound');
  return refreshed;
}

export async function clearCheckedItems(userId: string, listId: string): Promise<ShoppingList> {
  if (!supabase) {
    const lists = readDemoLists(userId);
    const list = lists.find((entry) => entry.id === listId);
    if (!list) throw new AppError('notFound');
    list.items = list.items.filter((item) => !item.checked);
    const updated = touch(list);
    writeDemoLists(userId, lists.map((entry) => (entry.id === listId ? updated : entry)));
    return updated;
  }
  const { error } = await supabase.from('shopping_list_items').delete().eq('list_id', listId).eq('checked', true);
  if (error) throw toAppError(error.message);
  const refreshed = await getShoppingList(listId);
  if (!refreshed) throw new AppError('notFound');
  return refreshed;
}

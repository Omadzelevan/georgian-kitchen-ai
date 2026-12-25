import type {
  Category,
  DietaryTag,
  Difficulty,
  Ingredient,
  IngredientCategory,
  Locale,
  Recipe,
  RecipeIngredient,
  RecipeQuery,
  RecipeStatus,
  RecipeStep,
  Region,
  Season,
  Unit,
} from '@/types';
import { categories as seedCategories } from '@/data/categories';
import { ingredients as seedIngredients, ingredientMap } from '@/data/ingredients';
import { regions as seedRegions } from '@/data/regions';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import * as demo from '@/lib/demoStore';

/**
 * Catalog repository: regions, categories, ingredients and recipes.
 * Uses Supabase when configured and the local demo catalog otherwise.
 */

export const DEFAULT_PAGE_SIZE = 9;

/* ------------------------------------------------------------------------- */
/*  Supabase row shapes & mappers                                             */
/* ------------------------------------------------------------------------- */

type MaybeArray<T> = T | T[] | null | undefined;

function first<T>(value: MaybeArray<T>): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

interface RegionRow {
  id: string;
  slug: string;
  name_ka: string;
  name_en: string;
  tagline_ka: string;
  tagline_en: string;
  description_ka: string;
  description_en: string;
  image_url: string | null;
  position: number;
}

interface CategoryRow {
  id: string;
  slug: string;
  name_ka: string;
  name_en: string;
  description_ka: string;
  description_en: string;
  position: number;
}

interface IngredientRow {
  id: string;
  slug: string;
  name_ka: string;
  name_en: string;
  aliases: string[] | null;
  category: IngredientCategory;
  image_url: string | null;
}

interface RecipeIngredientRow {
  quantity: number | string;
  unit: Unit;
  note_ka: string | null;
  note_en: string | null;
  group_ka: string | null;
  group_en: string | null;
  is_optional: boolean | null;
  is_key: boolean | null;
  position: number;
  ingredients: MaybeArray<{ slug: string }>;
}

interface RecipeStepRow {
  position: number;
  text_ka: string;
  text_en: string;
  image_url: string | null;
  timer_seconds: number | null;
}

interface RecipeRow {
  id: string;
  slug: string;
  status: RecipeStatus;
  is_sample: boolean;
  difficulty: Difficulty;
  prep_minutes: number;
  cook_minutes: number;
  base_servings: number;
  dietary: DietaryTag[];
  seasonal: Season[];
  image_url: string | null;
  video_url: string | null;
  video_title_ka: string | null;
  video_title_en: string | null;
  video_credit: string | null;
  rating_avg: number | string;
  rating_count: number;
  popularity: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  recipe_translations: MaybeArray<{ locale: Locale; title: string; summary: string; intro: string; tips: string[] | null }>;
  recipe_ingredients: MaybeArray<RecipeIngredientRow>;
  recipe_steps: MaybeArray<RecipeStepRow>;
  regions: MaybeArray<{ slug: string }>;
  categories: MaybeArray<{ slug: string }>;
}

const RECIPE_SELECT = [
  'id, slug, status, is_sample, difficulty, prep_minutes, cook_minutes, base_servings',
  'dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit',
  'rating_avg, rating_count, popularity, created_at, updated_at, published_at',
  'recipe_translations(locale, title, summary, intro, tips)',
  'recipe_ingredients(quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position, ingredients(slug))',
  'recipe_steps(position, text_ka, text_en, image_url, timer_seconds)',
  'regions(slug)',
  'categories(slug)',
].join(', ');

function mapRegionRow(row: RegionRow): Region {
  return {
    id: row.id,
    slug: row.slug,
    name: { ka: row.name_ka, en: row.name_en },
    tagline: { ka: row.tagline_ka, en: row.tagline_en },
    description: { ka: row.description_ka, en: row.description_en },
    imageUrl: row.image_url ?? undefined,
    position: row.position,
  };
}

function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: { ka: row.name_ka, en: row.name_en },
    description: { ka: row.description_ka, en: row.description_en },
    position: row.position,
  };
}

function mapIngredientRow(row: IngredientRow): Ingredient {
  return {
    id: row.id,
    slug: row.slug,
    name: { ka: row.name_ka, en: row.name_en },
    aliases: row.aliases ?? [],
    category: row.category,
    imageUrl: row.image_url ?? undefined,
  };
}

function localizedOrUndefined(ka: string | null, en: string | null) {
  if (!ka && !en) return undefined;
  return { ka: ka ?? '', en: en ?? '' };
}

export function mapRecipeRow(row: RecipeRow): Recipe {
  const translations = (Array.isArray(row.recipe_translations) ? row.recipe_translations : row.recipe_translations ? [row.recipe_translations] : []);
  const ka = translations.find((item) => item.locale === 'ka');
  const en = translations.find((item) => item.locale === 'en');
  const tipsKa = ka?.tips ?? [];
  const tipsEn = en?.tips ?? [];
  const tipsLength = Math.max(tipsKa.length, tipsEn.length);
  const tips = Array.from({ length: tipsLength }, (_, index) => ({ ka: tipsKa[index] ?? '', en: tipsEn[index] ?? '' })).filter(
    (tip) => tip.ka || tip.en,
  );

  const ingredientRows = (Array.isArray(row.recipe_ingredients) ? row.recipe_ingredients : row.recipe_ingredients ? [row.recipe_ingredients] : [])
    .slice()
    .sort((a, b) => a.position - b.position);

  const ingredients: RecipeIngredient[] = ingredientRows
    .map((item) => {
      const slug = first(item.ingredients)?.slug;
      if (!slug) return null;
      const entry: RecipeIngredient = {
        ingredientSlug: slug,
        quantity: Number(item.quantity),
        unit: item.unit,
      };
      const note = localizedOrUndefined(item.note_ka, item.note_en);
      const group = localizedOrUndefined(item.group_ka, item.group_en);
      if (note) entry.note = note;
      if (group) entry.group = group;
      if (item.is_optional) entry.optional = true;
      if (item.is_key) entry.key = true;
      return entry;
    })
    .filter((item): item is RecipeIngredient => item !== null);

  const stepRows = (Array.isArray(row.recipe_steps) ? row.recipe_steps : row.recipe_steps ? [row.recipe_steps] : [])
    .slice()
    .sort((a, b) => a.position - b.position);

  const steps: RecipeStep[] = stepRows.map((step, index) => {
    const mapped: RecipeStep = {
      order: step.position || index + 1,
      text: { ka: step.text_ka, en: step.text_en },
    };
    if (step.image_url) mapped.imageUrl = step.image_url;
    if (step.timer_seconds) mapped.timerSeconds = step.timer_seconds;
    return mapped;
  });

  const recipe: Recipe = {
    id: row.id,
    slug: row.slug,
    status: row.status,
    isSample: row.is_sample,
    regionSlug: first(row.regions)?.slug ?? '',
    categorySlug: first(row.categories)?.slug ?? '',
    difficulty: row.difficulty,
    prepMinutes: row.prep_minutes,
    cookMinutes: row.cook_minutes,
    baseServings: row.base_servings,
    dietary: row.dietary ?? [],
    seasonal: row.seasonal ?? [],
    title: { ka: ka?.title ?? '', en: en?.title ?? '' },
    summary: { ka: ka?.summary ?? '', en: en?.summary ?? '' },
    intro: { ka: ka?.intro ?? '', en: en?.intro ?? '' },
    tips,
    images: { main: row.image_url ?? undefined },
    video: row.video_url
      ? {
          url: row.video_url,
          title: { ka: row.video_title_ka ?? '', en: row.video_title_en ?? '' },
          credit: row.video_credit ?? undefined,
        }
      : null,
    ingredients,
    steps,
    ratingAvg: Number(row.rating_avg) || 0,
    ratingCount: row.rating_count ?? 0,
    popularity: row.popularity ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
  return recipe;
}

/* ------------------------------------------------------------------------- */
/*  Reference data                                                            */
/* ------------------------------------------------------------------------- */

export async function listIngredients(): Promise<Ingredient[]> {
  if (!supabase) {
    return [...seedIngredients, ...demo.getDemoCustomIngredients()];
  }
  const { data, error } = await supabase.from('ingredients').select('*').order('name_en');
  if (error) throw toAppError(error.message);
  return ((data ?? []) as IngredientRow[]).map(mapIngredientRow);
}

export async function addIngredient(input: {
  slug: string;
  nameKa: string;
  nameEn: string;
  category: IngredientCategory;
  aliases: string[];
}): Promise<Ingredient> {
  if (supabase) {
    const { data, error } = await supabase
      .from('ingredients')
      .insert({
        slug: input.slug,
        name_ka: input.nameKa,
        name_en: input.nameEn,
        category: input.category,
        aliases: input.aliases,
      })
      .select('*')
      .single();
    if (error) throw toAppError(error.message);
    return mapIngredientRow(data as IngredientRow);
  }

  await demo.ensureDemoAdmin();
  const existing = [...seedIngredients, ...demo.getDemoCustomIngredients()];
  if (existing.some((item) => item.slug === input.slug)) throw new AppError('slugTaken');
  const created: Ingredient = {
    id: demo.newId('ing'),
    slug: input.slug,
    name: { ka: input.nameKa, en: input.nameEn },
    category: input.category,
    aliases: Array.from(new Set(input.aliases.map((alias) => alias.trim().toLowerCase()).filter(Boolean))),
  };
  demo.addDemoCustomIngredient(created);
  return created;
}

export async function listRegions(): Promise<Region[]> {
  if (!supabase) {
    const published = demo.getDemoCatalog().filter((recipe) => recipe.status === 'published');
    return seedRegions
      .map((region) => ({
        ...region,
        recipeCount: published.filter((recipe) => recipe.regionSlug === region.slug).length,
      }))
      .sort((a, b) => a.position - b.position);
  }
  const [regionsResult, countsResult] = await Promise.all([
    supabase.from('regions').select('*').order('position'),
    supabase.from('recipes').select('region_id').eq('status', 'published'),
  ]);
  if (regionsResult.error) throw toAppError(regionsResult.error.message);
  if (countsResult.error) throw toAppError(countsResult.error.message);
  const counts = new Map<string, number>();
  for (const row of (countsResult.data ?? []) as Array<{ region_id: string }>) {
    counts.set(row.region_id, (counts.get(row.region_id) ?? 0) + 1);
  }
  return ((regionsResult.data ?? []) as RegionRow[]).map((row) => ({
    ...mapRegionRow(row),
    recipeCount: counts.get(row.id) ?? 0,
  }));
}

export async function listCategories(): Promise<Category[]> {
  if (!supabase) {
    const published = demo.getDemoCatalog().filter((recipe) => recipe.status === 'published');
    return seedCategories
      .map((category) => ({
        ...category,
        recipeCount: published.filter((recipe) => recipe.categorySlug === category.slug).length,
      }))
      .sort((a, b) => a.position - b.position);
  }
  const [categoriesResult, countsResult] = await Promise.all([
    supabase.from('categories').select('*').order('position'),
    supabase.from('recipes').select('category_id').eq('status', 'published'),
  ]);
  if (categoriesResult.error) throw toAppError(categoriesResult.error.message);
  if (countsResult.error) throw toAppError(countsResult.error.message);
  const counts = new Map<string, number>();
  for (const row of (countsResult.data ?? []) as Array<{ category_id: string }>) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }
  return ((categoriesResult.data ?? []) as CategoryRow[]).map((row) => ({
    ...mapCategoryRow(row),
    recipeCount: counts.get(row.id) ?? 0,
  }));
}

/* ------------------------------------------------------------------------- */
/*  Catalog queries (demo implementation)                                     */
/* ------------------------------------------------------------------------- */

function totalTime(recipe: Recipe): number {
  return recipe.prepMinutes + recipe.cookMinutes;
}

function matchesText(recipe: Recipe, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;
  const terms = query.split(/\s+/).filter(Boolean);
  const haystackParts: string[] = [
    recipe.title.ka,
    recipe.title.en,
    recipe.summary.ka,
    recipe.summary.en,
    recipe.regionSlug.replace(/-/g, ' '),
    recipe.categorySlug,
    ...recipe.ingredients.map((item) => {
      const entry = ingredientMap[item.ingredientSlug];
      return entry ? `${entry.name.ka} ${entry.name.en} ${entry.aliases.join(' ')}` : item.ingredientSlug;
    }),
  ];
  const haystack = haystackParts.join(' ').toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

function sortRecipes(recipes: Recipe[], sort: RecipeQuery['sort']): Recipe[] {
  const list = recipes.slice();
  switch (sort) {
    case 'newest':
      return list.sort(
        (a, b) => new Date(b.publishedAt ?? b.createdAt).getTime() - new Date(a.publishedAt ?? a.createdAt).getTime(),
      );
    case 'rating':
      return list.sort((a, b) => b.ratingAvg * Math.log1p(b.ratingCount) - a.ratingAvg * Math.log1p(a.ratingCount) || b.popularity - a.popularity);
    case 'quickest':
      return list.sort((a, b) => totalTime(a) - totalTime(b) || b.popularity - a.popularity);
    case 'popular':
    default:
      return list.sort((a, b) => b.popularity - a.popularity || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

function filterDemoRecipes(catalog: Recipe[], query: RecipeQuery, includeUnpublished: boolean): Recipe[] {
  return catalog.filter((recipe) => {
    if (!includeUnpublished && recipe.status !== 'published') return false;
    if (query.region && recipe.regionSlug !== query.region) return false;
    if (query.category && recipe.categorySlug !== query.category) return false;
    if (query.difficulty && recipe.difficulty !== query.difficulty) return false;
    if (query.maxTime && totalTime(recipe) > query.maxTime) return false;
    if (query.diet && !recipe.dietary.includes(query.diet)) return false;
    if (query.season && !recipe.seasonal.includes(query.season)) return false;
    if (query.hasVideo && !recipe.video?.url) return false;
    if (query.q && !matchesText(recipe, query.q)) return false;
    return true;
  });
}

export interface QueryOptions {
  page?: number;
  pageSize?: number;
}

export interface QueryResult {
  items: Recipe[];
  total: number;
  page: number;
  pageSize: number;
}

export async function queryRecipes(query: RecipeQuery = {}, options: QueryOptions = {}): Promise<QueryResult> {
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.max(1, Math.min(60, Math.floor(options.pageSize ?? DEFAULT_PAGE_SIZE)));
  const offset = (page - 1) * pageSize;

  if (!supabase) {
    const filtered = filterDemoRecipes(demo.getDemoCatalog(), query, false);
    const sorted = sortRecipes(filtered, query.sort ?? 'popular');
    return { items: sorted.slice(offset, offset + pageSize), total: sorted.length, page, pageSize };
  }

  const { data, error } = await supabase.rpc('search_recipes', {
    p_q: query.q?.trim() || null,
    p_region: query.region || null,
    p_category: query.category || null,
    p_difficulty: query.difficulty || null,
    p_max_time: query.maxTime || null,
    p_diet: query.diet || null,
    p_season: query.season || null,
    p_has_video: query.hasVideo ?? null,
    p_sort: query.sort ?? 'popular',
    p_limit: pageSize,
    p_offset: offset,
  });
  if (error) throw toAppError(error.message);
  const rows = (data ?? []) as Array<{ id: string; total: number | string }>;
  if (rows.length === 0) return { items: [], total: 0, page, pageSize };
  const total = Number(rows[0].total) || 0;
  const items = await fetchRecipesByIds(rows.map((row) => row.id));
  return { items, total, page, pageSize };
}

async function fetchRecipesByIds(ids: string[]): Promise<Recipe[]> {
  if (!supabase || ids.length === 0) return [];
  const { data, error } = await supabase.from('recipes').select(RECIPE_SELECT).in('id', ids);
  if (error) throw toAppError(error.message);
  const byId = new Map(((data ?? []) as unknown as RecipeRow[]).map((row) => [row.id, mapRecipeRow(row)]));
  return ids.map((id) => byId.get(id)).filter((recipe): recipe is Recipe => Boolean(recipe));
}

export async function getRecipeBySlug(slug: string, options: { includeUnpublished?: boolean } = {}): Promise<Recipe | null> {
  if (!supabase) {
    const recipe = demo.getDemoCatalog().find((item) => item.slug === slug);
    if (!recipe) return null;
    if (!options.includeUnpublished && recipe.status !== 'published') return null;
    return recipe;
  }
  let request = supabase.from('recipes').select(RECIPE_SELECT).eq('slug', slug);
  if (!options.includeUnpublished) request = request.eq('status', 'published');
  const { data, error } = await request.maybeSingle();
  if (error) throw toAppError(error.message);
  if (!data) return null;
  return mapRecipeRow(data as unknown as RecipeRow);
}

export async function getRecipeById(id: string): Promise<Recipe | null> {
  if (!supabase) return demo.getDemoCatalog().find((item) => item.id === id) ?? null;
  const { data, error } = await supabase.from('recipes').select(RECIPE_SELECT).eq('id', id).maybeSingle();
  if (error) throw toAppError(error.message);
  if (!data) return null;
  return mapRecipeRow(data as unknown as RecipeRow);
}

export async function getRecipesBySlugs(slugs: string[]): Promise<Recipe[]> {
  if (slugs.length === 0) return [];
  if (!supabase) {
    const catalog = demo.getDemoCatalog();
    return slugs
      .map((slug) => catalog.find((recipe) => recipe.slug === slug && recipe.status === 'published'))
      .filter((recipe): recipe is Recipe => Boolean(recipe));
  }
  const { data, error } = await supabase.from('recipes').select(RECIPE_SELECT).in('slug', slugs).eq('status', 'published');
  if (error) throw toAppError(error.message);
  const bySlug = new Map(((data ?? []) as unknown as RecipeRow[]).map((row) => [row.slug, mapRecipeRow(row)]));
  return slugs.map((slug) => bySlug.get(slug)).filter((recipe): recipe is Recipe => Boolean(recipe));
}

export async function getRecipesByIds(ids: string[]): Promise<Recipe[]> {
  return fetchRecipesByIds(ids);
}

/** Related recipes: same category or region first, then seasonal/dietary overlap, then popular. */
export async function getRelatedRecipes(recipe: Recipe, limit = 3): Promise<Recipe[]> {
  if (!supabase) {
    const others = demo
      .getDemoCatalog()
      .filter((item) => item.status === 'published' && item.id !== recipe.id);
    const scored = others
      .map((item) => {
        let score = 0;
        if (item.categorySlug === recipe.categorySlug) score += 3;
        if (item.regionSlug === recipe.regionSlug) score += 3;
        score += item.seasonal.filter((season) => recipe.seasonal.includes(season)).length;
        score += item.dietary.filter((tag) => recipe.dietary.includes(tag)).length * 0.5;
        return { item, score };
      })
      .sort((a, b) => b.score - a.score || b.item.popularity - a.item.popularity);
    return scored.slice(0, limit).map((entry) => entry.item);
  }

  const collected: Recipe[] = [];
  const seen = new Set<string>([recipe.id]);
  const passes: RecipeQuery[] = [
    { category: recipe.categorySlug, sort: 'popular' },
    { region: recipe.regionSlug, sort: 'popular' },
    { sort: 'popular' },
  ];
  for (const pass of passes) {
    if (collected.length >= limit) break;
    const result = await queryRecipes(pass, { pageSize: 8 });
    for (const item of result.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      collected.push(item);
      if (collected.length >= limit) break;
    }
  }
  return collected;
}

/* ------------------------------------------------------------------------- */
/*  Admin mutations                                                           */
/* ------------------------------------------------------------------------- */

export async function adminListRecipes(): Promise<Recipe[]> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    return demo
      .getDemoCatalog()
      .slice()
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }
  const { data, error } = await supabase.from('recipes').select(RECIPE_SELECT).order('updated_at', { ascending: false });
  if (error) throw toAppError(error.message);
  return ((data ?? []) as unknown as RecipeRow[]).map(mapRecipeRow);
}

export async function isSlugTaken(slug: string, excludeId?: string): Promise<boolean> {
  if (!supabase) {
    return demo.getDemoCatalog().some((recipe) => recipe.slug === slug && recipe.id !== excludeId);
  }
  const { data, error } = await supabase.from('recipes').select('id').eq('slug', slug).maybeSingle();
  if (error) throw toAppError(error.message);
  if (!data) return false;
  return (data as { id: string }).id !== excludeId;
}

export async function saveRecipe(input: Recipe, options: { isNew: boolean }): Promise<Recipe> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    const catalog = demo.getDemoCatalog();
    const now = new Date().toISOString();
    const normalized: Recipe = {
      ...input,
      updatedAt: now,
      createdAt: options.isNew ? now : input.createdAt,
      publishedAt: input.status === 'published' ? input.publishedAt ?? now : input.publishedAt ?? null,
    };
    const index = catalog.findIndex((recipe) => recipe.id === input.id);
    if (options.isNew) {
      if (catalog.some((recipe) => recipe.slug === input.slug)) throw new AppError('slugTaken');
      catalog.push(normalized);
    } else {
      if (index < 0) throw new AppError('recipeNotFound');
      if (catalog.some((recipe) => recipe.slug === input.slug && recipe.id !== input.id)) throw new AppError('slugTaken');
      catalog[index] = normalized;
    }
    demo.setDemoCatalog(catalog);
    return normalized;
  }

  const client = supabase;
  const [regionResult, categoryResult] = await Promise.all([
    client.from('regions').select('id').eq('slug', input.regionSlug).maybeSingle(),
    client.from('categories').select('id').eq('slug', input.categorySlug).maybeSingle(),
  ]);
  if (regionResult.error) throw toAppError(regionResult.error.message);
  if (categoryResult.error) throw toAppError(categoryResult.error.message);
  if (!regionResult.data) throw new AppError('validation', 'Unknown region');
  if (!categoryResult.data) throw new AppError('validation', 'Unknown category');

  const now = new Date().toISOString();
  const publishedAt = input.status === 'published' ? input.publishedAt ?? now : input.publishedAt ?? null;
  const baseRow = {
    slug: input.slug,
    status: input.status,
    is_sample: input.isSample,
    region_id: (regionResult.data as { id: string }).id,
    category_id: (categoryResult.data as { id: string }).id,
    difficulty: input.difficulty,
    prep_minutes: input.prepMinutes,
    cook_minutes: input.cookMinutes,
    base_servings: input.baseServings,
    dietary: input.dietary,
    seasonal: input.seasonal,
    image_url: input.images.main || null,
    video_url: input.video?.url || null,
    video_title_ka: input.video?.title.ka || null,
    video_title_en: input.video?.title.en || null,
    video_credit: input.video?.credit || null,
    popularity: input.popularity,
    updated_at: now,
    published_at: publishedAt,
  };

  if (options.isNew) {
    const { data: authData } = await client.auth.getUser();
    const { error } = await client
      .from('recipes')
      .insert({ ...baseRow, id: input.id, created_by: authData.user?.id ?? null, created_at: now });
    if (error) throw toAppError(error.message);
  } else {
    const { error } = await client.from('recipes').update(baseRow).eq('id', input.id);
    if (error) throw toAppError(error.message);
  }

  // Replace child records (translations, ingredient lines, steps).
  const [delTranslations, delIngredients, delSteps] = await Promise.all([
    client.from('recipe_translations').delete().eq('recipe_id', input.id),
    client.from('recipe_ingredients').delete().eq('recipe_id', input.id),
    client.from('recipe_steps').delete().eq('recipe_id', input.id),
  ]);
  for (const result of [delTranslations, delIngredients, delSteps]) {
    if (result.error) throw toAppError(result.error.message);
  }

  const { error: translationError } = await client.from('recipe_translations').insert([
    {
      recipe_id: input.id,
      locale: 'ka',
      title: input.title.ka.trim(),
      summary: input.summary.ka.trim(),
      intro: input.intro.ka.trim(),
      tips: input.tips.map((tip) => tip.ka.trim()).filter(Boolean),
    },
    {
      recipe_id: input.id,
      locale: 'en',
      title: input.title.en.trim(),
      summary: input.summary.en.trim(),
      intro: input.intro.en.trim(),
      tips: input.tips.map((tip) => tip.en.trim()).filter(Boolean),
    },
  ]);
  if (translationError) throw toAppError(translationError.message);

  const { data: ingredientData, error: ingredientsError } = await client.from('ingredients').select('id, slug');
  if (ingredientsError) throw toAppError(ingredientsError.message);
  const ingredientIds = new Map(((ingredientData ?? []) as Array<{ id: string; slug: string }>).map((row) => [row.slug, row.id]));
  const ingredientRows = input.ingredients
    .filter((item) => ingredientIds.has(item.ingredientSlug))
    .map((item, index) => ({
      recipe_id: input.id,
      ingredient_id: ingredientIds.get(item.ingredientSlug) as string,
      quantity: item.quantity,
      unit: item.unit,
      note_ka: item.note?.ka || null,
      note_en: item.note?.en || null,
      group_ka: item.group?.ka || null,
      group_en: item.group?.en || null,
      is_optional: Boolean(item.optional),
      is_key: Boolean(item.key),
      position: index + 1,
    }));
  if (ingredientRows.length > 0) {
    const { error } = await client.from('recipe_ingredients').insert(ingredientRows);
    if (error) throw toAppError(error.message);
  }

  const stepRows = input.steps.map((step, index) => ({
    recipe_id: input.id,
    position: index + 1,
    text_ka: step.text.ka.trim(),
    text_en: step.text.en.trim(),
    image_url: step.imageUrl || null,
    timer_seconds: step.timerSeconds ?? null,
  }));
  if (stepRows.length > 0) {
    const { error } = await client.from('recipe_steps').insert(stepRows);
    if (error) throw toAppError(error.message);
  }

  const saved = await getRecipeById(input.id);
  if (!saved) throw new AppError('recipeNotFound');
  return saved;
}

export async function updateRecipeStatus(id: string, status: RecipeStatus): Promise<Recipe> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    const catalog = demo.getDemoCatalog();
    const index = catalog.findIndex((recipe) => recipe.id === id);
    if (index < 0) throw new AppError('recipeNotFound');
    const now = new Date().toISOString();
    catalog[index] = {
      ...catalog[index],
      status,
      updatedAt: now,
      publishedAt: status === 'published' ? catalog[index].publishedAt ?? now : catalog[index].publishedAt,
    };
    demo.setDemoCatalog(catalog);
    return catalog[index];
  }
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('recipes')
    .update({ status, updated_at: now, published_at: status === 'published' ? now : null })
    .eq('id', id)
    .select(RECIPE_SELECT)
    .single();
  if (error) throw toAppError(error.message);
  return mapRecipeRow(data as unknown as RecipeRow);
}

export async function deleteRecipe(id: string): Promise<void> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    const catalog = demo.getDemoCatalog();
    if (!catalog.some((recipe) => recipe.id === id)) throw new AppError('recipeNotFound');
    demo.setDemoCatalog(catalog.filter((recipe) => recipe.id !== id));
    return;
  }
  const { error } = await supabase.from('recipes').delete().eq('id', id);
  if (error) throw toAppError(error.message);
}

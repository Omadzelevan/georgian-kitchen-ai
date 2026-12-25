/**
 * Generates `supabase/seed.sql` from the typed seed catalog in `src/data`.
 *
 *   npm run generate:seed
 *
 * The output is idempotent: reference rows are upserted by slug, recipes are
 * upserted by slug and their child rows (translations, ingredient lines, steps)
 * are replaced. All sample recipes are marked `is_sample = true` — they are
 * development content and must never be presented as professionally verified.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Recipe } from '../src/types';
import { categories } from '../src/data/categories';
import { ingredients } from '../src/data/ingredients';
import { seedRecipes } from '../src/data/recipes';
import { regions } from '../src/data/regions';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const outFile = resolve(root, 'supabase', 'seed.sql');

/* ----------------------------- SQL formatting ----------------------------- */

function sqlText(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlNullable(value: string | null | undefined): string {
  return value === null || value === undefined || value === '' ? 'null' : sqlText(value);
}

function sqlTextArray(values: string[]): string {
  if (values.length === 0) return `'{}'::text[]`;
  return `array[${values.map(sqlText).join(', ')}]::text[]`;
}

function sqlNumber(value: number): string {
  if (!Number.isFinite(value)) throw new Error(`Non-finite number in seed data: ${value}`);
  return String(Math.round(value * 100) / 100);
}

/** Deterministic, RFC-4122-shaped UUID derived from a stable key. */
function seedUuid(key: string): string {
  const hash = createHash('md5').update(`georgian-kitchen-ai:${key}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
}

const slugSubquery = (table: 'regions' | 'categories' | 'ingredients' | 'recipes', slug: string): string =>
  `(select id from public.${table} where slug = ${sqlText(slug)})`;

/* ------------------------------- validation ------------------------------- */

function validateCatalog(): void {
  const regionSlugs = new Set(regions.map((region) => region.slug));
  const categorySlugs = new Set(categories.map((category) => category.slug));
  const ingredientSlugs = new Set(ingredients.map((ingredient) => ingredient.slug));
  const seen = new Set<string>();

  if (regionSlugs.size !== regions.length) throw new Error('Duplicate region slug in src/data/regions.ts');
  if (categorySlugs.size !== categories.length) throw new Error('Duplicate category slug in src/data/categories.ts');
  if (ingredientSlugs.size !== ingredients.length) throw new Error('Duplicate ingredient slug in src/data/ingredients.ts');

  for (const recipe of seedRecipes) {
    if (seen.has(recipe.slug)) throw new Error(`Duplicate recipe slug: ${recipe.slug}`);
    seen.add(recipe.slug);
    if (!regionSlugs.has(recipe.regionSlug)) throw new Error(`Recipe "${recipe.slug}" uses unknown region "${recipe.regionSlug}"`);
    if (!categorySlugs.has(recipe.categorySlug)) throw new Error(`Recipe "${recipe.slug}" uses unknown category "${recipe.categorySlug}"`);
    if (recipe.ingredients.length === 0) throw new Error(`Recipe "${recipe.slug}" has no ingredients`);
    if (recipe.steps.length === 0) throw new Error(`Recipe "${recipe.slug}" has no steps`);
    for (const line of recipe.ingredients) {
      if (!ingredientSlugs.has(line.ingredientSlug)) {
        throw new Error(`Recipe "${recipe.slug}" uses unknown ingredient "${line.ingredientSlug}"`);
      }
      if (!Number.isFinite(line.quantity) || line.quantity < 0) {
        throw new Error(`Recipe "${recipe.slug}" has an invalid quantity for "${line.ingredientSlug}"`);
      }
      if (line.unit === 'to_taste') continue;
    }
    for (const step of recipe.steps) {
      if (!step.text.ka.trim() || !step.text.en.trim()) {
        throw new Error(`Recipe "${recipe.slug}" has a step without both ka/en text`);
      }
    }
    if (!recipe.title.ka.trim() || !recipe.title.en.trim()) {
      throw new Error(`Recipe "${recipe.slug}" is missing a localized title`);
    }
  }
}

/* ------------------------------ section builders --------------------------- */

const lines: string[] = [];

function push(line = ''): void {
  lines.push(line);
}

function buildHeader(): void {
  push('-- ============================================================================');
  push('-- Georgian Kitchen AI — seed.sql');
  push('-- GENERATED FILE — do not edit by hand. Run `npm run generate:seed` instead.');
  push('--');
  push(`-- Source: src/data/* (${regions.length} regions, ${categories.length} categories, ${ingredients.length} ingredients, ${seedRecipes.length} sample recipes).`);
  push('-- Every recipe below is sample development content (is_sample = true) and is');
  push('-- never presented as professionally tested or verified.');
  push('-- ============================================================================');
  push();
  push('begin;');
  push();
}

function buildRegions(): void {
  push('-- ----------------------------------------------------------------------------');
  push('-- Regions');
  push('-- ----------------------------------------------------------------------------');
  push('insert into public.regions (id, slug, name_ka, name_en, tagline_ka, tagline_en, description_ka, description_en, image_url, position) values');
  regions.forEach((region, index) => {
    const values = [
      sqlText(seedUuid(`region:${region.slug}`)),
      sqlText(region.slug),
      sqlText(region.name.ka),
      sqlText(region.name.en),
      sqlText(region.tagline.ka),
      sqlText(region.tagline.en),
      sqlText(region.description.ka),
      sqlText(region.description.en),
      sqlNullable(region.imageUrl),
      String(region.position),
    ].join(', ');
    push(`  (${values})${index === regions.length - 1 ? '' : ','}`);
  });
  push('on conflict (slug) do update set');
  push('  name_ka = excluded.name_ka,');
  push('  name_en = excluded.name_en,');
  push('  tagline_ka = excluded.tagline_ka,');
  push('  tagline_en = excluded.tagline_en,');
  push('  description_ka = excluded.description_ka,');
  push('  description_en = excluded.description_en,');
  push('  image_url = coalesce(excluded.image_url, public.regions.image_url),');
  push('  position = excluded.position;');
  push();
}

function buildCategories(): void {
  push('-- ----------------------------------------------------------------------------');
  push('-- Categories');
  push('-- ----------------------------------------------------------------------------');
  push('insert into public.categories (id, slug, name_ka, name_en, description_ka, description_en, position) values');
  categories.forEach((category, index) => {
    const values = [
      sqlText(seedUuid(`category:${category.slug}`)),
      sqlText(category.slug),
      sqlText(category.name.ka),
      sqlText(category.name.en),
      sqlText(category.description.ka),
      sqlText(category.description.en),
      String(category.position),
    ].join(', ');
    push(`  (${values})${index === categories.length - 1 ? '' : ','}`);
  });
  push('on conflict (slug) do update set');
  push('  name_ka = excluded.name_ka,');
  push('  name_en = excluded.name_en,');
  push('  description_ka = excluded.description_ka,');
  push('  description_en = excluded.description_en,');
  push('  position = excluded.position;');
  push();
}

function buildIngredients(): void {
  push('-- ----------------------------------------------------------------------------');
  push('-- Ingredients (canonical dictionary with bilingual aliases for AI Chef matching)');
  push('-- ----------------------------------------------------------------------------');
  push('insert into public.ingredients (id, slug, name_ka, name_en, aliases, category, image_url) values');
  ingredients.forEach((ingredient, index) => {
    const values = [
      sqlText(seedUuid(`ingredient:${ingredient.slug}`)),
      sqlText(ingredient.slug),
      sqlText(ingredient.name.ka),
      sqlText(ingredient.name.en),
      sqlTextArray(ingredient.aliases),
      sqlText(ingredient.category),
      sqlNullable(ingredient.imageUrl),
    ].join(', ');
    push(`  (${values})${index === ingredients.length - 1 ? '' : ','}`);
  });
  push('on conflict (slug) do update set');
  push('  name_ka = excluded.name_ka,');
  push('  name_en = excluded.name_en,');
  push('  aliases = excluded.aliases,');
  push('  category = excluded.category,');
  push('  image_url = coalesce(excluded.image_url, public.ingredients.image_url);');
  push();
}

function buildRecipe(recipe: Recipe): void {
  push(`-- ${recipe.title.en} (${recipe.slug}) — sample recipe, not verified`);

  const dietaryList = recipe.dietary.length ? sqlTextArray(recipe.dietary) : `'{}'::text[]`;
  const seasonalList = recipe.seasonal.length ? sqlTextArray(recipe.seasonal) : `'{}'::text[]`;
  const values = [
    sqlText(seedUuid(`recipe:${recipe.slug}`)),
    sqlText(recipe.slug),
    sqlText(recipe.status),
    recipe.isSample ? 'true' : 'false',
    slugSubquery('regions', recipe.regionSlug),
    slugSubquery('categories', recipe.categorySlug),
    sqlText(recipe.difficulty),
    String(recipe.prepMinutes),
    String(recipe.cookMinutes),
    String(recipe.baseServings),
    dietaryList,
    seasonalList,
    sqlNullable(recipe.images.main),
    sqlNullable(recipe.video?.url),
    sqlNullable(recipe.video?.title.ka),
    sqlNullable(recipe.video?.title.en),
    sqlNullable(recipe.video?.credit),
    sqlNumber(recipe.ratingAvg),
    String(recipe.ratingCount),
    String(recipe.popularity),
    sqlText(recipe.createdAt),
    sqlText(recipe.updatedAt),
    sqlNullable(recipe.publishedAt ?? null),
  ].join(', ');

  push('insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values');
  push(`  (${values})`);
  push('on conflict (slug) do update set');
  push('  status = excluded.status,');
  push('  is_sample = excluded.is_sample,');
  push('  region_id = excluded.region_id,');
  push('  category_id = excluded.category_id,');
  push('  difficulty = excluded.difficulty,');
  push('  prep_minutes = excluded.prep_minutes,');
  push('  cook_minutes = excluded.cook_minutes,');
  push('  base_servings = excluded.base_servings,');
  push('  dietary = excluded.dietary,');
  push('  seasonal = excluded.seasonal,');
  push('  image_url = excluded.image_url,');
  push('  video_url = excluded.video_url,');
  push('  video_title_ka = excluded.video_title_ka,');
  push('  video_title_en = excluded.video_title_en,');
  push('  video_credit = excluded.video_credit,');
  push('  popularity = excluded.popularity,');
  push('  updated_at = excluded.updated_at,');
  push('  published_at = excluded.published_at;');

  // Child rows are replaced so re-running the seed never duplicates data.
  push(`delete from public.recipe_translations where recipe_id = ${slugSubquery('recipes', recipe.slug)};`);
  push(`delete from public.recipe_ingredients where recipe_id = ${slugSubquery('recipes', recipe.slug)};`);
  push(`delete from public.recipe_steps where recipe_id = ${slugSubquery('recipes', recipe.slug)};`);

  push('insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values');
  push(
    `  (${slugSubquery('recipes', recipe.slug)}, 'ka', ${sqlText(recipe.title.ka)}, ${sqlText(recipe.summary.ka)}, ${sqlText(recipe.intro.ka)}, ${sqlTextArray(recipe.tips.map((tip) => tip.ka))}),`,
  );
  push(
    `  (${slugSubquery('recipes', recipe.slug)}, 'en', ${sqlText(recipe.title.en)}, ${sqlText(recipe.summary.en)}, ${sqlText(recipe.intro.en)}, ${sqlTextArray(recipe.tips.map((tip) => tip.en))});`,
  );

  push('insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values');
  recipe.ingredients.forEach((item, index) => {
    const row = [
      slugSubquery('recipes', recipe.slug),
      slugSubquery('ingredients', item.ingredientSlug),
      sqlNumber(item.quantity),
      sqlText(item.unit),
      sqlNullable(item.note?.ka),
      sqlNullable(item.note?.en),
      sqlNullable(item.group?.ka),
      sqlNullable(item.group?.en),
      item.optional ? 'true' : 'false',
      item.key ? 'true' : 'false',
      String(index + 1),
    ].join(', ');
    push(`  (${row})${index === recipe.ingredients.length - 1 ? ';' : ','}`);
  });

  push('insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values');
  recipe.steps.forEach((step, index) => {
    const row = [
      slugSubquery('recipes', recipe.slug),
      String(index + 1),
      sqlText(step.text.ka),
      sqlText(step.text.en),
      sqlNullable(step.imageUrl),
      step.timerSeconds === undefined ? 'null' : String(Math.max(0, Math.round(step.timerSeconds))),
    ].join(', ');
    push(`  (${row})${index === recipe.steps.length - 1 ? ';' : ','}`);
  });
  push();
}

function buildRecipes(): void {
  push('-- ----------------------------------------------------------------------------');
  push('-- Sample recipes (is_sample = true — development content, not verified)');
  push('-- ----------------------------------------------------------------------------');
  push();
  for (const recipe of seedRecipes) buildRecipe(recipe);
}

function buildFooter(): void {
  push('commit;');
  push();
}

/* ---------------------------------- main ---------------------------------- */

function main(): void {
  validateCatalog();
  buildHeader();
  buildRegions();
  buildCategories();
  buildIngredients();
  buildRecipes();
  buildFooter();

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${lines.join('\n')}`, 'utf8');

  const relative = outFile.slice(root.length + 1).replace(/\\/g, '/');
  console.log(
    `Wrote ${relative}: ${regions.length} regions, ${categories.length} categories, ${ingredients.length} ingredients, ${seedRecipes.length} sample recipes.`,
  );
}

main();

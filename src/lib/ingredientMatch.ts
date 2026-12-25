import type { Ingredient, IngredientMatch, Localized, Recipe, RecipeIngredient } from '@/types';
import { ingredientMap } from '@/data/ingredients';

/**
 * AI Chef Mode A — ingredient normalisation and recipe compatibility ranking.
 * 100% deterministic and client-side: no AI model is called for this mode, and
 * existing (published) recipes are always preferred over generated suggestions.
 */

export const MATCH_THRESHOLD = 40;

const STOP_WORDS = new Set([
  // English
  'a', 'an', 'the', 'of', 'and', 'or', 'some', 'few', 'fresh', 'dried', 'dry', 'ground', 'chopped',
  'minced', 'raw', 'cooked', 'organic', 'large', 'small', 'medium', 'whole', 'plain', 'grated',
  'sliced', 'crushed', 'warm', 'cold', 'hot', 'to', 'taste', 'cup', 'cups', 'gram', 'grams', 'g',
  'kg', 'ml', 'l', 'liter', 'litre', 'piece', 'pieces', 'pcs', 'clove', 'cloves', 'tbsp', 'tsp',
  'pinch', 'bunch', 'sprig', 'handful', 'can', 'cans', 'pack', 'packet', 'bottle', 'jar',
  // Georgian
  'და', 'ან', 'ცოტა', 'ახალი', 'მშრალი', 'დაფქვილი', 'წვრილად', 'დაჭრილი', 'გახეხილი', 'მოხარშული',
  'ერთი', 'ორი', 'სამი', 'თბილი', 'ცივი', 'მთელი', 'გემოვნებით', 'ცალი', 'გრამი', 'მლ', 'ლიტრი',
]);

const DIACRITICS = /[\u0300-\u036f]/g;
const PUNCTUATION = /[.,;:!?()[\]{}"'“”„«»/\\|_+*&^%$#@~`<>=-]/g;

/** Lowercase, strip punctuation/diacritics and collapse whitespace. */
export function normalizeIngredientText(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFKD')
    .replace(DIACRITICS, '')
    .replace(PUNCTUATION, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Very light English singularisation that is safe for ingredient names. */
export function singularize(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith('ies') && token.length > 4) return `${token.slice(0, -3)}y`;
  if (/(tomatoes|potatoes|heroes|mangoes)$/.test(token)) return token.slice(0, -2);
  if (/(ches|shes|sses|xes|zes)$/.test(token)) return token.slice(0, -2);
  if (token.endsWith('s') && !token.endsWith('ss') && !token.endsWith('us')) return token.slice(0, -1);
  return token;
}

/** Split normalised input into meaningful, singularised tokens. */
export function tokenizeIngredient(input: string): string[] {
  const normalized = normalizeIngredientText(input);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .map((token) => token.replace(/^\d+(?:[.,]\d+)?(?:g|kg|ml|l)?$/i, '')) // strip pure quantities
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token) && !/^\d+$/.test(token))
    .map(singularize);
}

export interface IngredientLookupEntry {
  slug: string;
  name: Localized;
  phraseTokens: string[][];
}

/** Build a tokenised lookup table from the ingredient dictionary. */
export function buildIngredientLookup(ingredients: Ingredient[]): IngredientLookupEntry[] {
  return ingredients.map((ingredient) => {
    const phrases = [ingredient.name.en, ingredient.name.ka, ...ingredient.aliases];
    const phraseTokens = phrases
      .map(tokenizeIngredient)
      .filter((tokens) => tokens.length > 0);
    return { slug: ingredient.slug, name: ingredient.name, phraseTokens };
  });
}

function phraseMatches(phrase: string[], tokens: string[]): boolean {
  if (phrase.length === 0 || tokens.length === 0) return false;
  if (phrase.length === 1) return tokens.includes(phrase[0]);
  // Multi-word ingredient names/aliases match when all their words are present.
  return phrase.every((word) => tokens.includes(word));
}

/**
 * Resolve a single free-text ingredient to a dictionary slug (or null).
 * Picks the ingredient with the most specific (longest) matching phrase.
 */
export function resolveIngredientSlug(raw: string, lookup: IngredientLookupEntry[]): string | null {
  const tokens = tokenizeIngredient(raw);
  if (tokens.length === 0) return null;
  let best: { slug: string; weight: number } | null = null;
  for (const entry of lookup) {
    for (const phrase of entry.phraseTokens) {
      if (phraseMatches(phrase, tokens)) {
        const weight = phrase.length * 10 + phrase.join('').length;
        if (!best || weight > best.weight) best = { slug: entry.slug, weight };
      }
    }
  }
  return best?.slug ?? null;
}

export interface ResolvedUserIngredients {
  /** Distinct dictionary slugs the user's list maps to. */
  slugs: Set<string>;
  /** Per-input resolution, useful for UI feedback. */
  resolved: Array<{ raw: string; slug: string | null }>;
  /** Inputs that did not match the dictionary. */
  unresolved: string[];
}

/** Resolve every ingredient the user typed into dictionary slugs. */
export function resolveUserIngredients(
  rawInputs: string[],
  ingredients: Ingredient[] = Object.values(ingredientMap),
): ResolvedUserIngredients {
  const lookup = buildIngredientLookup(ingredients);
  const slugs = new Set<string>();
  const resolved: Array<{ raw: string; slug: string | null }> = [];
  const unresolved: string[] = [];
  for (const raw of rawInputs) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const slug = resolveIngredientSlug(cleaned, lookup);
    resolved.push({ raw: cleaned, slug });
    if (slug) slugs.add(slug);
    else unresolved.push(cleaned);
  }
  return { slugs, resolved, unresolved };
}

function ingredientDisplay(ingredient: RecipeIngredient): Localized {
  const entry = ingredientMap[ingredient.ingredientSlug];
  return entry?.name ?? { ka: ingredient.ingredientSlug, en: ingredient.ingredientSlug };
}

export interface RankOptions {
  /** Only recipes with at least this compatibility score are returned. */
  threshold?: number;
  /** When true, drafts/archived recipes are ignored. Defaults to true. */
  publishedOnly?: boolean;
}

/**
 * Rank recipes by how well they fit the ingredients a user has at home.
 *
 * Score (0–100):
 *   60%  required-ingredient coverage  (optional ingredients never count against you)
 *   25%  key-ingredient coverage       (core flavours of the dish)
 *   15%  use of the user's pantry      (how many of the user's items the recipe uses)
 */
export function rankRecipesByIngredients(
  recipes: Recipe[],
  userSlugs: Set<string>,
  options: RankOptions = {},
): IngredientMatch[] {
  const threshold = options.threshold ?? MATCH_THRESHOLD;
  const publishedOnly = options.publishedOnly ?? true;
  if (userSlugs.size === 0) return [];

  const matches: IngredientMatch[] = [];

  for (const recipe of recipes) {
    if (publishedOnly && recipe.status !== 'published') continue;

    const required = recipe.ingredients.filter((item) => !item.optional);
    const optional = recipe.ingredients.filter((item) => item.optional);
    const keyRequired = required.filter((item) => item.key);

    const matchedRequired = required.filter((item) => userSlugs.has(item.ingredientSlug));
    if (matchedRequired.length === 0) continue;

    const matchedOptional = optional.filter((item) => userSlugs.has(item.ingredientSlug));
    const missingRequired = required.filter((item) => !userSlugs.has(item.ingredientSlug));
    const missingOptional = optional.filter((item) => !userSlugs.has(item.ingredientSlug));

    const allRecipeSlugs = new Set(recipe.ingredients.map((item) => item.ingredientSlug));
    const usedUserIngredients = Array.from(userSlugs).filter((slug) => allRecipeSlugs.has(slug));

    const coverage = required.length > 0 ? matchedRequired.length / required.length : 0;
    const keyCoverage = keyRequired.length > 0 ? matchedRequired.filter((item) => item.key).length / keyRequired.length : coverage;
    const usage = userSlugs.size > 0 ? usedUserIngredients.length / userSlugs.size : 0;

    const score = Math.round(Math.min(1, 0.6 * coverage + 0.25 * keyCoverage + 0.15 * usage) * 100);
    if (score < threshold) continue;

    matches.push({
      recipe,
      score,
      matched: [...matchedRequired, ...matchedOptional].map((item) => item.ingredientSlug),
      missing: missingRequired,
      optionalMissing: missingOptional,
      usedUserIngredients,
    });
  }

  return matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.missing.length !== b.missing.length) return a.missing.length - b.missing.length;
    return b.recipe.popularity - a.recipe.popularity;
  });
}

/** Display name for a recipe ingredient slug (dictionary first, slug fallback). */
export function getIngredientName(slug: string): Localized {
  return ingredientMap[slug]?.name ?? { ka: slug, en: slug };
}

export { ingredientDisplay };

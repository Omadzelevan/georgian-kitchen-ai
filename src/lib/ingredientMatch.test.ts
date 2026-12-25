import { describe, expect, it } from 'vitest';
import { ingredients } from '@/data/ingredients';
import { seedRecipes } from '@/data/recipes';
import { regions } from '@/data/regions';
import { categories } from '@/data/categories';
import {
  MATCH_THRESHOLD,
  normalizeIngredientText,
  rankRecipesByIngredients,
  resolveUserIngredients,
  singularize,
  tokenizeIngredient,
} from './ingredientMatch';

describe('ingredient normalisation', () => {
  it('lowercases, strips punctuation and collapses whitespace', () => {
    expect(normalizeIngredientText('  Fresh   Cilantro, chopped! ')).toBe('fresh cilantro chopped');
    expect(normalizeIngredientText('Crème Fraîche')).toBe('creme fraiche');
  });

  it('singularises common English plurals', () => {
    expect(singularize('eggs')).toBe('egg');
    expect(singularize('tomatoes')).toBe('tomato');
    expect(singularize('berries')).toBe('berry');
    expect(singularize('cloves')).toBe('clove');
    expect(singularize('glass')).toBe('glass');
  });

  it('drops quantities and stop words when tokenising', () => {
    expect(tokenizeIngredient('200 g fresh flour')).toEqual(['flour']);
    expect(tokenizeIngredient('2 eggs')).toEqual(['egg']);
    expect(tokenizeIngredient('წვრილად დაჭრილი ხახვი')).toEqual(['ხახვი']);
  });

  it('resolves English, Georgian and synonym names to the same dictionary slug', () => {
    const result = resolveUserIngredients(
      ['eggs', 'კვერცხი', 'Sulguni cheese', 'suluguni', 'yogurt', 'red kidney beans', 'all-purpose flour', 'წითელი ლობიო', 'butter'],
      ingredients,
    );
    expect(result.slugs.has('egg')).toBe(true);
    expect(result.slugs.has('sulguni')).toBe(true);
    expect(result.slugs.has('matsoni')).toBe(true);
    expect(result.slugs.has('red_beans')).toBe(true);
    expect(result.slugs.has('flour')).toBe(true);
    expect(result.slugs.has('butter')).toBe(true);
    expect(result.slugs.size).toBe(6);
    expect(result.unresolved).toEqual([]);
  });

  it('reports ingredients that are not in the dictionary', () => {
    const result = resolveUserIngredients(['dragon fruit', 'flour'], ingredients);
    expect(Array.from(result.slugs)).toEqual(['flour']);
    expect(result.unresolved).toEqual(['dragon fruit']);
  });
});

describe('recipe compatibility ranking', () => {
  const rank = (items: string[]) => {
    const { slugs } = resolveUserIngredients(items, ingredients);
    return rankRecipesByIngredients(seedRecipes, slugs);
  };

  it('returns nothing for an empty pantry', () => {
    expect(rankRecipesByIngredients(seedRecipes, new Set())).toEqual([]);
  });

  it('ranks a nearly complete khinkali pantry first with khinkali on top', () => {
    const results = rank([
      'flour', 'water', 'salt', 'beef', 'pork', 'onion', 'broth', 'cilantro', 'blue fenugreek', 'cumin', 'black pepper',
    ]);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].recipe.slug).toBe('khinkali');
    expect(results[0].missing).toEqual([]);
    expect(results[0].score).toBeGreaterThanOrEqual(85);
  });

  it('lists missing ingredients and ignores optional ones for the match score', () => {
    const results = rank(['flour', 'milk', 'yeast', 'sugar', 'salt', 'eggs', 'sulguni', 'butter']);
    const adjarian = results.find((match) => match.recipe.slug === 'adjarian-khachapuri');
    expect(adjarian).toBeDefined();
    expect(adjarian?.missing.map((item) => item.ingredientSlug)).toEqual(['imeretian_cheese']);
  });

  it('does not match recipes when only a single staple overlaps', () => {
    const results = rank(['salt']);
    expect(results).toEqual([]);
  });

  it('never returns drafts or archived recipes', () => {
    const draft = {
      ...seedRecipes[0],
      slug: 'draft-khinkali',
      status: 'draft' as const,
    };
    const { slugs } = resolveUserIngredients(
      ['flour', 'water', 'salt', 'beef', 'pork', 'onion', 'broth', 'cilantro', 'blue fenugreek', 'cumin', 'black pepper'],
      ingredients,
    );
    const results = rankRecipesByIngredients([draft, ...seedRecipes], slugs);
    expect(results.some((match) => match.recipe.slug === 'draft-khinkali')).toBe(false);
    expect(results.every((match) => match.score >= MATCH_THRESHOLD)).toBe(true);
  });

  it('is deterministic and sorted by descending score', () => {
    const results = rank(['flour', 'water', 'salt', 'sulguni', 'imeretian cheese', 'eggs', 'butter', 'milk', 'yeast', 'sugar']);
    const scores = results.map((match) => match.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    expect(results.map((match) => match.recipe.slug)).toContain('imeretian-khachapuri');
  });
});

describe('seed data integrity', () => {
  const categorySlugs = new Set(categories.map((category) => category.slug));
  const regionSlugs = new Set(regions.map((region) => region.slug));
  const ingredientSlugs = new Set(ingredients.map((ingredient) => ingredient.slug));

  it('has unique slugs', () => {
    expect(new Set(seedRecipes.map((recipe) => recipe.slug)).size).toBe(seedRecipes.length);
    expect(new Set(ingredients.map((ingredient) => ingredient.slug)).size).toBe(ingredients.length);
    expect(new Set(regions.map((region) => region.slug)).size).toBe(regions.length);
    expect(new Set(categories.map((category) => category.slug)).size).toBe(categories.length);
  });

  it.each(seedRecipes.map((recipe) => [recipe.slug, recipe] as const))(
    'recipe %s is complete and referentially valid',
    (_slug, recipe) => {
      expect(regionSlugs.has(recipe.regionSlug)).toBe(true);
      expect(categorySlugs.has(recipe.categorySlug)).toBe(true);
      expect(recipe.isSample).toBe(true);
      expect(recipe.status).toBe('published');
      expect(recipe.title.ka.length).toBeGreaterThan(1);
      expect(recipe.title.en.length).toBeGreaterThan(1);
      expect(recipe.summary.ka.length).toBeGreaterThan(10);
      expect(recipe.summary.en.length).toBeGreaterThan(10);
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThan(0);
      expect(recipe.baseServings).toBeGreaterThan(0);
      for (const tag of recipe.dietary) {
        expect(['vegetarian', 'vegan', 'gluten_free', 'dairy_free']).toContain(tag);
      }
      for (const tag of recipe.seasonal) {
        expect(['winter', 'spring', 'summer', 'autumn']).toContain(tag);
      }
      const recipeIngredientSlugs = recipe.ingredients.map((item) => item.ingredientSlug);
      expect(new Set(recipeIngredientSlugs).size).toBe(recipeIngredientSlugs.length);
      for (const item of recipe.ingredients) {
        expect(ingredientSlugs.has(item.ingredientSlug)).toBe(true);
        expect(item.quantity).toBeGreaterThanOrEqual(0);
      }
      recipe.steps.forEach((step, index) => {
        expect(step.order).toBe(index + 1);
        expect(step.text.ka.length).toBeGreaterThan(5);
        expect(step.text.en.length).toBeGreaterThan(5);
        if (step.timerSeconds !== undefined) {
          expect(step.timerSeconds).toBeGreaterThan(0);
          expect(step.timerSeconds).toBeLessThanOrEqual(86400);
        }
      });
      for (const tip of recipe.tips) {
        expect(tip.ka.length).toBeGreaterThan(5);
        expect(tip.en.length).toBeGreaterThan(5);
      }
    },
  );

  it('only references verified dietary tags', () => {
    const allowed = new Set(['vegetarian', 'vegan', 'gluten_free', 'dairy_free']);
    for (const recipe of seedRecipes) {
      for (const tag of recipe.dietary) expect(allowed.has(tag)).toBe(true);
      for (const tag of recipe.seasonal) expect(['winter', 'spring', 'summer', 'autumn']).toContain(tag);
    }
  });
});

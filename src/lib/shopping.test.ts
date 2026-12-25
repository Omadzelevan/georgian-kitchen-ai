import { describe, expect, it } from 'vitest';
import type { Recipe } from '@/types';
import { seedRecipes } from '@/data/recipes';
import { buildShoppingItemsFromRecipe } from './shopping';

const khinkali = seedRecipes.find((recipe) => recipe.slug === 'khinkali') as Recipe;

describe('buildShoppingItemsFromRecipe', () => {
  it('maps every recipe ingredient to a shopping item with localized names', () => {
    const items = buildShoppingItemsFromRecipe(khinkali, khinkali.baseServings);
    expect(items).toHaveLength(khinkali.ingredients.length);
    for (const item of items) {
      expect(item.recipeSlug).toBe('khinkali');
      expect(item.name.ka.length).toBeGreaterThan(0);
      expect(item.name.en.length).toBeGreaterThan(0);
    }
  });

  it('scales quantities from the recipe base servings to the target servings', () => {
    const base = buildShoppingItemsFromRecipe(khinkali, khinkali.baseServings);
    const doubled = buildShoppingItemsFromRecipe(khinkali, khinkali.baseServings * 2);
    const baseFlour = base.find((item) => item.name.en === 'Wheat flour');
    const doubleFlour = doubled.find((item) => item.name.en === 'Wheat flour');
    expect(baseFlour?.quantity).not.toBeNull();
    expect(doubleFlour?.quantity).toBe((baseFlour?.quantity ?? 0) * 2);
  });

  it('falls back to the ingredient slug when the dictionary entry is missing', () => {
    const recipe: Recipe = {
      ...khinkali,
      slug: 'custom-recipe',
      baseServings: 2,
      ingredients: [
        { ingredientSlug: 'mystery_spice', quantity: 1, unit: 'tsp' },
        { ingredientSlug: 'salt', quantity: 1, unit: 'to_taste' },
      ],
    };
    const items = buildShoppingItemsFromRecipe(recipe, 2);
    expect(items[0].name).toEqual({ ka: 'mystery_spice', en: 'mystery_spice' });
    expect(items[0].quantity).toBe(1);
    expect(items[1].name.en).toBe('Salt');
    expect(items[1].quantity).toBeNull();
    expect(items[1].unit).toBe('to_taste');
  });
});

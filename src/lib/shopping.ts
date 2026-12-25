import type { Recipe } from '@/types';
import { getIngredient } from '@/data/ingredients';
import { scaledQuantity } from '@/lib/scaling';
import type { NewShoppingItem } from '@/lib/api/shopping';

/** Convert a recipe's ingredients (scaled to `targetServings`) into shopping-list items. */
export function buildShoppingItemsFromRecipe(recipe: Recipe, targetServings: number): NewShoppingItem[] {
  return recipe.ingredients.map((item) => {
    const entry = getIngredient(item.ingredientSlug);
    const name = entry ? entry.name : { ka: item.ingredientSlug, en: item.ingredientSlug };
    const quantity = item.unit === 'to_taste' ? null : scaledQuantity(item.quantity, recipe.baseServings, targetServings);
    return {
      name,
      quantity,
      unit: item.unit,
      recipeSlug: recipe.slug,
    };
  });
}

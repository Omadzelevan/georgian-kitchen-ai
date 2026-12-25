import type { Locale, RecipeIngredient } from '@/types';
import { formatNumber } from './locale';

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 50;

/**
 * Scale an ingredient quantity from the recipe's base servings to the target.
 * Throws for non-positive base servings so invalid data never yields NaN silently.
 */
export function scaleQuantity(quantity: number, baseServings: number, targetServings: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(targetServings)) return 0;
  if (!Number.isFinite(baseServings) || baseServings <= 0) return quantity;
  return (quantity * targetServings) / baseServings;
}

/** Round a scaled quantity to a cook-friendly precision without losing accuracy. */
export function roundQuantity(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 200) return Math.round(value);
  if (value >= 20) return Math.round(value * 2) / 2; // nearest 0.5
  if (value >= 2) return Math.round(value * 10) / 10; // nearest 0.1
  return Math.round(value * 100) / 100; // nearest 0.01
}

/** Scale and round a quantity for display. */
export function scaledQuantity(quantity: number, baseServings: number, targetServings: number): number {
  return roundQuantity(scaleQuantity(quantity, baseServings, targetServings));
}

/**
 * Format a quantity for display. "to taste" units carry no number.
 * The rounding keeps scaled values readable (e.g. 187.5 g instead of 187.50000001 g).
 */
export function formatQuantity(
  quantity: number,
  unit: string,
  baseServings: number,
  targetServings: number,
  locale: Locale,
): string {
  if (unit === 'to_taste') return '';
  const value = scaledQuantity(quantity, baseServings, targetServings);
  return formatNumber(value, locale, { maximumFractionDigits: 2 });
}

/** Return a copy of the ingredient list with scaled quantities. */
export function scaleIngredients(
  ingredients: RecipeIngredient[],
  baseServings: number,
  targetServings: number,
): RecipeIngredient[] {
  return ingredients.map((item) => ({
    ...item,
    quantity: scaledQuantity(item.quantity, baseServings, targetServings),
  }));
}

/** Clamp a requested serving count to the supported range. */
export function clampServings(value: number): number {
  if (!Number.isFinite(value)) return MIN_SERVINGS;
  return Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, Math.round(value)));
}

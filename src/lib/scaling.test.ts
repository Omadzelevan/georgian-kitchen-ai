import { describe, expect, it } from 'vitest';
import { clampServings, formatQuantity, roundQuantity, scaleIngredients, scaleQuantity } from './scaling';
import type { RecipeIngredient } from '@/types';

describe('servings scaling', () => {
  it('scales linearly from the base servings', () => {
    expect(scaleQuantity(600, 4, 2)).toBe(300);
    expect(scaleQuantity(600, 4, 6)).toBe(900);
    expect(scaleQuantity(4, 4, 1)).toBe(1);
    expect(scaleQuantity(3, 2, 3)).toBe(4.5);
  });

  it('handles fractional target servings accurately', () => {
    expect(scaleQuantity(100, 3, 1)).toBeCloseTo(33.3333, 3);
    expect(scaleQuantity(0.5, 2, 5)).toBe(1.25);
  });

  it('is safe with invalid base servings and non-finite values', () => {
    expect(scaleQuantity(100, 0, 4)).toBe(100);
    expect(scaleQuantity(Number.NaN, 4, 4)).toBe(0);
    expect(scaleQuantity(100, 4, Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('rounds to cook-friendly precision', () => {
    expect(roundQuantity(187.5)).toBe(187.5);
    expect(roundQuantity(333.3333)).toBe(333);
    expect(roundQuantity(33.3333)).toBe(33.5);
    expect(roundQuantity(4.16666)).toBe(4.2);
    expect(roundQuantity(0.8333)).toBe(0.83);
    expect(roundQuantity(0)).toBe(0);
  });

  it('formats quantities per locale and hides numbers for "to taste"', () => {
    expect(formatQuantity(600, 'g', 4, 2, 'en')).toBe('300');
    expect(formatQuantity(600, 'g', 4, 2, 'ka')).toBe('300');
    expect(formatQuantity(100, 'g', 4, 3, 'en')).toBe('75');
    expect(formatQuantity(2, 'to_taste', 4, 8, 'en')).toBe('');
    expect(formatQuantity(0.5, 'tsp', 4, 4, 'en')).toBe('0.5');
  });

  it('does not mutate the original ingredient list', () => {
    const ingredients: RecipeIngredient[] = [
      { ingredientSlug: 'flour', quantity: 400, unit: 'g' },
      { ingredientSlug: 'salt', quantity: 6, unit: 'g', optional: true },
    ];
    const scaled = scaleIngredients(ingredients, 4, 8);
    expect(scaled[0].quantity).toBe(800);
    expect(ingredients[0].quantity).toBe(400);
  });

  it('clamps servings to the supported range', () => {
    expect(clampServings(0)).toBe(1);
    expect(clampServings(-5)).toBe(1);
    expect(clampServings(4.4)).toBe(4);
    expect(clampServings(999)).toBe(50);
    expect(clampServings(Number.NaN)).toBe(1);
  });
});

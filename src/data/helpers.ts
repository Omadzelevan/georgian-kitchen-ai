import type { Localized, RecipeIngredient, RecipeStep, Unit } from '@/types';

/** Shorthand for a bilingual pair: bi(Georgian, English). */
export function bi(ka: string, en: string): Localized {
  return { ka, en };
}

/** Shorthand for a recipe ingredient line. */
export function ing(
  ingredientSlug: string,
  quantity: number,
  unit: Unit,
  extra: Omit<Partial<RecipeIngredient>, 'ingredientSlug' | 'quantity' | 'unit'> = {},
): RecipeIngredient {
  return { ingredientSlug, quantity, unit, ...extra };
}

export type StepInput = [
  ka: string,
  en: string,
  extra?: Pick<RecipeStep, 'imageUrl' | 'timerSeconds'>,
];

/** Build ordered steps from [ka, en, extra?] tuples. */
export function stepList(list: StepInput[]): RecipeStep[] {
  return list.map(([ka, en, extra], index) => ({
    order: index + 1,
    text: bi(ka, en),
    ...(extra ?? {}),
  }));
}

/** Group label helper for ingredient sections. */
export function group(ka: string, en: string): Localized {
  return bi(ka, en);
}

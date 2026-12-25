import { z } from 'zod';

/** Shared Zod schemas for forms, admin editor and AI responses. */

export const emailSchema = z.string().trim().min(1, 'required').email('email');
export const passwordSchema = z.string().min(8, 'passwordMin').max(72, 'passwordMin');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'required').max(72, 'passwordMin'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    displayName: z.string().trim().min(2, 'nameMin').max(60, 'nameMax'),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'required'),
    preferredLocale: z.enum(['ka', 'en'], { errorMap: () => ({ message: 'select' }) }),
    acceptNote: z.literal(true, { errorMap: () => ({ message: 'terms' }) }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwordMatch',
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const profileSchema = z.object({
  displayName: z.string().trim().min(2, 'nameMin').max(60, 'nameMax'),
  preferredLocale: z.enum(['ka', 'en'], { errorMap: () => ({ message: 'select' }) }),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const commentSchema = z.object({
  body: z.string().trim().min(2, 'commentMin').max(2000, 'commentMax'),
});
export type CommentValues = z.infer<typeof commentSchema>;

export const shoppingListSchema = z.object({
  title: z.string().trim().min(1, 'listName').max(60, 'listName'),
});
export type ShoppingListValues = z.infer<typeof shoppingListSchema>;

export const shoppingItemSchema = z.object({
  name: z.string().trim().min(1, 'required').max(120, 'nameMax'),
  quantity: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || (!Number.isNaN(Number(value.replace(',', '.'))) && Number(value.replace(',', '.')) >= 0 && Number(value.replace(',', '.')) <= 100000), {
      message: 'quantity',
    }),
  unit: z.string(),
});
export type ShoppingItemValues = z.infer<typeof shoppingItemSchema>;

export const ingredientCategories = ['pantry', 'produce', 'dairy', 'meat', 'spice', 'grain', 'other'] as const;

export const newIngredientSchema = z.object({
  nameKa: z.string().trim().min(2, 'ingredientName').max(80, 'ingredientName'),
  nameEn: z.string().trim().min(2, 'ingredientName').max(80, 'ingredientName'),
  category: z.enum(ingredientCategories, { errorMap: () => ({ message: 'select' }) }),
  aliases: z.string().max(400).optional(),
});
export type NewIngredientValues = z.infer<typeof newIngredientSchema>;

/** Admin recipe editor form schema (flattened for React Hook Form). */
export const recipeFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'admin.validate.slug')
    .max(80, 'admin.validate.slug')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'admin.validate.slug'),
  regionSlug: z.string().min(1, 'admin.validate.region'),
  categorySlug: z.string().min(1, 'admin.validate.category'),
  difficulty: z.enum(['easy', 'medium', 'hard'], { errorMap: () => ({ message: 'validation.select' }) }),
  prepMinutes: z.coerce
    .number({ invalid_type_error: 'validation.positiveInt' })
    .int('validation.positiveInt')
    .min(0, 'validation.positiveInt')
    .max(2000, 'validation.positiveInt'),
  cookMinutes: z.coerce
    .number({ invalid_type_error: 'validation.positiveInt' })
    .int('validation.positiveInt')
    .min(0, 'validation.positiveInt')
    .max(4000, 'validation.positiveInt'),
  baseServings: z.coerce
    .number({ invalid_type_error: 'validation.servings' })
    .int('validation.servings')
    .min(1, 'validation.servings')
    .max(50, 'validation.servings'),
  dietary: z.array(z.enum(['vegetarian', 'vegan', 'gluten_free', 'dairy_free'])),
  seasonal: z.array(z.enum(['winter', 'spring', 'summer', 'autumn'])),
  isSample: z.boolean(),
  imageUrl: z
    .string()
    .trim()
    .max(2000000)
    .refine((value) => value === '' || /^https:\/\/[^\s]+$/i.test(value) || value.startsWith('/images/') || value.startsWith('data:image/'), {
      message: 'admin.validate.imageUrl',
    }),
  videoUrl: z
    .string()
    .trim()
    .refine((value) => value === '' || /^https:\/\/[^\s]+$/i.test(value), { message: 'admin.validate.videoUrl' }),
  videoTitleKa: z.string().trim().max(160),
  videoTitleEn: z.string().trim().max(160),
  videoCredit: z.string().trim().max(120),
  titleKa: z.string().trim().max(140),
  titleEn: z.string().trim().max(140),
  summaryKa: z.string().trim().max(400),
  summaryEn: z.string().trim().max(400),
  introKa: z.string().trim().max(3000),
  introEn: z.string().trim().max(3000),
  tipsKa: z.string().max(3000),
  tipsEn: z.string().max(3000),
  ingredients: z
    .array(
      z.object({
        ingredientSlug: z.string().min(1, 'admin.validate.ingredients'),
        quantity: z.coerce
          .number({ invalid_type_error: 'admin.validate.quantity' })
          .min(0, 'admin.validate.quantity')
          .max(100000, 'admin.validate.quantity'),
        unit: z.enum(['g', 'kg', 'ml', 'l', 'piece', 'clove', 'tbsp', 'tsp', 'pinch', 'bunch', 'sprig', 'cup', 'to_taste'], {
          errorMap: () => ({ message: 'validation.select' }),
        }),
        groupKa: z.string().trim().max(60),
        groupEn: z.string().trim().max(60),
        noteKa: z.string().trim().max(160),
        noteEn: z.string().trim().max(160),
        optional: z.boolean(),
        key: z.boolean(),
      }),
    )
    .max(80),
  steps: z
    .array(
      z.object({
        textKa: z.string().trim().max(2000),
        textEn: z.string().trim().max(2000),
        imageUrl: z
          .string()
          .trim()
          .max(600)
          .refine((value) => value === '' || /^https:\/\/[^\s]+$/i.test(value) || value.startsWith('/images/'), {
            message: 'validation.url',
          }),
        timerMinutes: z
          .string()
          .trim()
          .refine((value) => value === '' || (!Number.isNaN(Number(value)) && Number(value) >= 0 && Number(value) <= 1440), {
            message: 'validation.quantity',
          }),
      }),
    )
    .max(60),
});

export type RecipeFormValues = z.input<typeof recipeFormSchema>;
export type RecipeFormParsed = z.output<typeof recipeFormSchema>;

/** Ingredient list that a published recipe must satisfy. */
export function publishProblems(values: RecipeFormParsed, t: (key: string) => string): string[] {
  const problems: string[] = [];
  if (values.titleKa.length < 2) problems.push(t('admin.validate.titleKa'));
  if (values.titleEn.length < 2) problems.push(t('admin.validate.titleEn'));
  if (values.summaryKa.length < 10) problems.push(t('admin.validate.summaryKa'));
  if (values.summaryEn.length < 10) problems.push(t('admin.validate.summaryEn'));
  if (values.introKa.length < 10) problems.push(t('admin.validate.introKa'));
  if (values.introEn.length < 10) problems.push(t('admin.validate.introEn'));
  if (!values.regionSlug) problems.push(t('admin.validate.region'));
  if (!values.categorySlug) problems.push(t('admin.validate.category'));
  if (values.ingredients.length === 0 || values.ingredients.some((item) => !item.ingredientSlug)) {
    problems.push(t('admin.validate.ingredients'));
  }
  if (values.steps.length === 0) {
    problems.push(t('admin.validate.steps'));
  } else {
    if (values.steps.some((step) => step.textKa.length < 3)) problems.push(t('admin.validate.stepKa'));
    if (values.steps.some((step) => step.textEn.length < 3)) problems.push(t('admin.validate.stepEn'));
  }
  return problems;
}

/** AI Chef response validation (defence in depth on top of the Edge Function). */
export const aiSuggestionSchema = z.object({
  dishName: z.string().min(1).max(160),
  description: z.string().max(1200).default(''),
  locale: z.enum(['ka', 'en']).optional(),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1).max(160),
        quantity: z.string().max(120).default(''),
        missing: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(60),
  steps: z.array(z.string().min(1).max(2000)).min(1).max(40),
  prepMinutes: z.coerce.number().min(0).max(1440).default(0),
  cookMinutes: z.coerce.number().min(0).max(2880).default(0),
  servings: z.coerce.number().min(1).max(50).default(2),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  missingIngredients: z.array(z.string().max(160)).max(40).default([]),
  safetyWarnings: z.array(z.string().max(600)).max(20).default([]),
  tips: z.array(z.string().max(600)).max(20).optional(),
});

export const recognizeResponseSchema = z.object({
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        confidence: z.coerce.number().min(0).max(1).default(0.5),
      }),
    )
    .max(40),
});

export const aiRequestInputSchema = z.object({
  mode: z.enum(['suggest', 'recognize']),
  locale: z.enum(['ka', 'en']),
  ingredients: z.array(z.string().trim().min(1).max(80)).max(40).optional(),
  preferences: z.string().trim().max(400).optional(),
  diet: z.enum(['any', 'vegetarian', 'vegan', 'gluten_free', 'dairy_free']).optional(),
  servings: z.coerce.number().int().min(1).max(12).optional(),
  maxTime: z.coerce.number().int().min(15).max(600).optional(),
  imageBase64: z.string().max(8_000_000).optional(),
  imageMimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional(),
});

/** Client-side AI upload constraints (mirrored on the Edge Function). */
export const AI_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const AI_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** Admin media upload constraints. */
export const MEDIA_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const MEDIA_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

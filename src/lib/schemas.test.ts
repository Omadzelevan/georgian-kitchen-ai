import { describe, expect, it } from 'vitest';
import {
  aiRequestInputSchema,
  aiSuggestionSchema,
  commentSchema,
  emailSchema,
  loginSchema,
  newIngredientSchema,
  passwordSchema,
  profileSchema,
  publishProblems,
  recognizeResponseSchema,
  recipeFormSchema,
  registerSchema,
  shoppingItemSchema,
  shoppingListSchema,
} from './schemas';

const validRegistration = {
  displayName: 'Nino Beridze',
  email: 'nino@example.com',
  password: 'strongpass1',
  confirmPassword: 'strongpass1',
  preferredLocale: 'ka' as const,
  acceptNote: true as const,
};

const validRecipeForm = {
  slug: 'test-recipe',
  regionSlug: 'kakheti',
  categorySlug: 'stews',
  difficulty: 'easy' as const,
  prepMinutes: 15,
  cookMinutes: 30,
  baseServings: 4,
  dietary: ['vegetarian' as const],
  seasonal: ['autumn' as const],
  isSample: true,
  imageUrl: '',
  videoUrl: '',
  videoTitleKa: '',
  videoTitleEn: '',
  videoCredit: '',
  titleKa: 'სატესტო რეცეპტი',
  titleEn: 'Test recipe',
  summaryKa: 'სატესტო მოკლე აღწერა',
  summaryEn: 'A short test summary',
  introKa: 'სატესტო შესავალი ტექსტი',
  introEn: 'A test introduction text',
  tipsKa: 'რჩევა',
  tipsEn: 'Tip',
  ingredients: [
    {
      ingredientSlug: 'flour',
      quantity: 100,
      unit: 'g' as const,
      groupKa: '',
      groupEn: '',
      noteKa: '',
      noteEn: '',
      optional: false,
      key: true,
    },
  ],
  steps: [{ textKa: 'აურიეთ', textEn: 'Mix well', imageUrl: '', timerMinutes: '' }],
};

describe('auth and profile schemas', () => {
  it('validates email and password rules', () => {
    expect(emailSchema.safeParse('nino@example.com').success).toBe(true);
    expect(emailSchema.safeParse('not-an-email').success).toBe(false);
    expect(passwordSchema.safeParse('12345678').success).toBe(true);
    expect(passwordSchema.safeParse('short').success).toBe(false);
  });

  it('accepts a valid login and trims the email', () => {
    const result = loginSchema.parse({ email: '  nino@example.com  ', password: 'secret' });
    expect(result.email).toBe('nino@example.com');
    expect(loginSchema.safeParse({ email: '', password: '' }).success).toBe(false);
  });

  it('requires matching passwords and accepted terms on registration', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);

    const mismatch = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'different1' });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]).toMatchObject({ path: ['confirmPassword'], message: 'passwordMatch' });
    }

    expect(registerSchema.safeParse({ ...validRegistration, acceptNote: false }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegistration, displayName: 'A' }).success).toBe(false);
  });

  it('validates profile, comment and shopping list inputs', () => {
    expect(profileSchema.safeParse({ displayName: 'Nino', preferredLocale: 'en' }).success).toBe(true);
    expect(profileSchema.safeParse({ displayName: 'N', preferredLocale: 'en' }).success).toBe(false);
    expect(commentSchema.safeParse({ body: '  Great recipe!  ' }).success).toBe(true);
    expect(commentSchema.safeParse({ body: ' ' }).success).toBe(false);
    expect(shoppingListSchema.safeParse({ title: 'Weekend shopping' }).success).toBe(true);
    expect(shoppingListSchema.safeParse({ title: '' }).success).toBe(false);
  });
});

describe('ingredient and shopping item schemas', () => {
  it('accepts valid new ingredients and rejects unknown categories', () => {
    expect(newIngredientSchema.safeParse({ nameKa: 'ნიორი', nameEn: 'Garlic', category: 'produce' }).success).toBe(true);
    expect(newIngredientSchema.safeParse({ nameKa: 'ნიორი', nameEn: 'Garlic', category: 'unknown' }).success).toBe(false);
  });

  it('validates optional shopping quantities including comma decimals', () => {
    expect(shoppingItemSchema.safeParse({ name: 'Flour', unit: 'g' }).success).toBe(true);
    expect(shoppingItemSchema.safeParse({ name: 'Flour', quantity: '2,5', unit: 'kg' }).success).toBe(true);
    expect(shoppingItemSchema.safeParse({ name: 'Flour', quantity: '-1', unit: 'g' }).success).toBe(false);
    expect(shoppingItemSchema.safeParse({ name: 'Flour', quantity: 'many', unit: 'g' }).success).toBe(false);
    expect(shoppingItemSchema.safeParse({ name: '', quantity: '1', unit: 'g' }).success).toBe(false);
  });
});

describe('recipeFormSchema', () => {
  it('parses a valid recipe form and coerces numeric strings', () => {
    const parsed = recipeFormSchema.parse({
      ...validRecipeForm,
      prepMinutes: '20',
      ingredients: [{ ...validRecipeForm.ingredients[0], quantity: '250' }],
    });
    expect(parsed.prepMinutes).toBe(20);
    expect(parsed.ingredients[0].quantity).toBe(250);
  });

  it('rejects invalid slugs, URLs, quantities and timers', () => {
    expect(recipeFormSchema.safeParse({ ...validRecipeForm, slug: 'Bad Slug!' }).success).toBe(false);
    expect(recipeFormSchema.safeParse({ ...validRecipeForm, videoUrl: 'http://example.com/v' }).success).toBe(false);
    expect(recipeFormSchema.safeParse({ ...validRecipeForm, imageUrl: 'javascript:alert(1)' }).success).toBe(false);
    expect(
      recipeFormSchema.safeParse({
        ...validRecipeForm,
        ingredients: [{ ...validRecipeForm.ingredients[0], quantity: -1 }],
      }).success,
    ).toBe(false);
    expect(
      recipeFormSchema.safeParse({
        ...validRecipeForm,
        steps: [{ ...validRecipeForm.steps[0], timerMinutes: '2000' }],
      }).success,
    ).toBe(false);
  });

  it('allows https images, /images paths and data:image URLs', () => {
    for (const imageUrl of ['https://example.com/a.jpg', '/images/a.jpg', 'data:image/jpeg;base64,AAAA']) {
      expect(recipeFormSchema.safeParse({ ...validRecipeForm, imageUrl }).success).toBe(true);
    }
  });
});

describe('publishProblems', () => {
  const t = (key: string) => key;

  it('returns no problems for a complete recipe', () => {
    const parsed = recipeFormSchema.parse(validRecipeForm);
    expect(publishProblems(parsed, t)).toEqual([]);
  });

  it('lists every missing required field', () => {
    const parsed = recipeFormSchema.parse({
      ...validRecipeForm,
      titleKa: 'ა',
      titleEn: '',
      summaryKa: 'მოკლე',
      summaryEn: '',
      introKa: '',
      introEn: 'short',
      ingredients: [],
      steps: [],
    });
    const problems = publishProblems(parsed, t);
    expect(problems).toContain('admin.validate.titleKa');
    expect(problems).toContain('admin.validate.titleEn');
    expect(problems).toContain('admin.validate.summaryKa');
    expect(problems).toContain('admin.validate.summaryEn');
    expect(problems).toContain('admin.validate.introKa');
    expect(problems).toContain('admin.validate.introEn');
    expect(problems).toContain('admin.validate.ingredients');
    expect(problems).toContain('admin.validate.steps');
  });

  it('flags steps with too-short text', () => {
    const parsed = recipeFormSchema.parse({
      ...validRecipeForm,
      steps: [{ ...validRecipeForm.steps[0], textKa: 'ab', textEn: 'ab' }],
    });
    expect(publishProblems(parsed, t)).toEqual(
      expect.arrayContaining(['admin.validate.stepKa', 'admin.validate.stepEn']),
    );
  });
});

describe('AI schemas', () => {
  it('parses a valid AI suggestion and applies defaults', () => {
    const parsed = aiSuggestionSchema.parse({
      dishName: 'Bean stew',
      ingredients: [{ name: 'beans' }],
      steps: ['Cook the beans'],
    });
    expect(parsed.description).toBe('');
    expect(parsed.prepMinutes).toBe(0);
    expect(parsed.servings).toBe(2);
    expect(parsed.difficulty).toBe('medium');
    expect(parsed.missingIngredients).toEqual([]);
  });

  it('rejects an AI suggestion without ingredients or steps', () => {
    expect(aiSuggestionSchema.safeParse({ dishName: 'Bean stew', ingredients: [], steps: ['Cook'] }).success).toBe(false);
    expect(aiSuggestionSchema.safeParse({ dishName: 'Bean stew', ingredients: [{ name: 'beans' }], steps: [] }).success).toBe(false);
  });

  it('validates recognition responses and clamps confidence to 0..1', () => {
    expect(recognizeResponseSchema.safeParse({ ingredients: [{ name: 'tomato', confidence: 0.9 }] }).success).toBe(true);
    expect(recognizeResponseSchema.safeParse({ ingredients: [{ name: 'tomato', confidence: 1.5 }] }).success).toBe(false);
    expect(recognizeResponseSchema.safeParse({ ingredients: [{ name: '', confidence: 0.5 }] }).success).toBe(false);
  });

  it('validates AI request input', () => {
    expect(aiRequestInputSchema.safeParse({ mode: 'suggest', locale: 'en', ingredients: ['egg'] }).success).toBe(true);
    expect(aiRequestInputSchema.safeParse({ mode: 'match', locale: 'en' }).success).toBe(false);
    expect(aiRequestInputSchema.safeParse({ mode: 'suggest', locale: 'de' }).success).toBe(false);
    expect(
      aiRequestInputSchema.safeParse({ mode: 'recognize', locale: 'en', imageMimeType: 'image/gif' }).success,
    ).toBe(false);
  });
});

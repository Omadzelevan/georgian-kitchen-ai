/**
 * Domain types shared by the UI, the repository layer and the seed generator.
 * These mirror the PostgreSQL schema in supabase/migrations.
 */

export type Locale = 'ka' | 'en';

export interface Localized {
  ka: string;
  en: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type DietaryTag = 'vegetarian' | 'vegan' | 'gluten_free' | 'dairy_free';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export type RecipeStatus = 'draft' | 'published' | 'archived';

export type IngredientCategory =
  | 'pantry'
  | 'produce'
  | 'dairy'
  | 'meat'
  | 'spice'
  | 'grain'
  | 'other';

export type Unit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'piece'
  | 'clove'
  | 'tbsp'
  | 'tsp'
  | 'pinch'
  | 'bunch'
  | 'sprig'
  | 'cup'
  | 'to_taste';

export interface Region {
  id: string;
  slug: string;
  name: Localized;
  tagline: Localized;
  description: Localized;
  imageUrl?: string;
  position: number;
  /** Filled by the repository (published recipe count). */
  recipeCount?: number;
}

export interface Category {
  id: string;
  slug: string;
  name: Localized;
  description: Localized;
  position: number;
  recipeCount?: number;
}

export interface Ingredient {
  id: string;
  slug: string;
  name: Localized;
  aliases: string[];
  category: IngredientCategory;
  imageUrl?: string;
}

export interface RecipeIngredient {
  ingredientSlug: string;
  /** Quantity for `baseServings` of the recipe. */
  quantity: number;
  unit: Unit;
  note?: Localized;
  group?: Localized;
  optional?: boolean;
  /** Key ingredients weigh more in the AI Chef compatibility score. */
  key?: boolean;
}

export interface RecipeStep {
  order: number;
  text: Localized;
  imageUrl?: string;
  timerSeconds?: number;
}

export interface RecipeVideo {
  url: string;
  title: Localized;
  /** Optional credit line, e.g. the original channel name. */
  credit?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  status: RecipeStatus;
  /** Sample content created for development. Never presented as verified. */
  isSample: boolean;
  regionSlug: string;
  categorySlug: string;
  difficulty: Difficulty;
  prepMinutes: number;
  cookMinutes: number;
  baseServings: number;
  dietary: DietaryTag[];
  seasonal: Season[];
  title: Localized;
  summary: Localized;
  intro: Localized;
  tips: Localized[];
  images: {
    main?: string;
    gallery?: string[];
  };
  video?: RecipeVideo | null;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  ratingAvg: number;
  ratingCount: number;
  popularity: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
}

export type UserRole = 'user' | 'admin';
export type PlanTier = 'free' | 'premium';

export interface AppUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  plan: PlanTier;
  preferredLocale: Locale;
  avatarUrl?: string | null;
  createdAt: string;
}

export type CommentStatus = 'published' | 'pending' | 'hidden';

export interface RecipeComment {
  id: string;
  recipeSlug: string;
  userId: string;
  authorName: string;
  body: string;
  status: CommentStatus;
  createdAt: string;
}

export interface RatingSummary {
  average: number;
  count: number;
  /** Rating of the current user, if any. */
  myRating: number | null;
}

export interface RecipeQuery {
  q?: string;
  region?: string;
  category?: string;
  difficulty?: Difficulty;
  /** Maximum total time in minutes. */
  maxTime?: number;
  diet?: DietaryTag;
  /** Only recipes tagged for this season. */
  season?: Season;
  /** Only recipes that have a video tutorial attached. */
  hasVideo?: boolean;
  sort?: 'popular' | 'newest' | 'rating' | 'quickest';
}

export interface ShoppingList {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  items: ShoppingListItem[];
}

export interface ShoppingListItem {
  id: string;
  name: Localized;
  quantity: number | null;
  unit: Unit | null;
  checked: boolean;
  recipeSlug?: string | null;
}

export type AiMode = 'match' | 'suggest' | 'recognize';

export type AiSuggestionLocale = Locale;

export interface AiGeneratedIngredient {
  name: string;
  quantity: string;
  /** True when the user is unlikely to have it at home. */
  missing?: boolean;
}

export interface AiGeneratedSuggestion {
  dishName: string;
  description: string;
  locale: Locale;
  ingredients: AiGeneratedIngredient[];
  steps: string[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: Difficulty;
  missingIngredients: string[];
  safetyWarnings: string[];
  tips?: string[];
}

export interface SavedAiSuggestion {
  id: string;
  userSlug: string;
  locale: Locale;
  suggestion: AiGeneratedSuggestion;
  savedAt: string;
}

export interface AiUsageSummary {
  used: number;
  limit: number;
  plan: PlanTier;
}

export interface RecognizedIngredient {
  name: string;
  /** 0..1 confidence as reported by the vision model. */
  confidence: number;
}

export interface IngredientMatch {
  recipe: Recipe;
  /** 0..100 compatibility score. */
  score: number;
  matched: string[];
  missing: RecipeIngredient[];
  optionalMissing: RecipeIngredient[];
  usedUserIngredients: string[];
}

export interface AdminAiUsageRow {
  id: string;
  userId: string;
  userEmail: string | null;
  mode: AiMode;
  status: 'success' | 'error' | 'rate_limited';
  model: string | null;
  totalTokens: number | null;
  latencyMs: number | null;
  locale: string | null;
  errorCode: string | null;
  createdAt: string;
}

export interface AdminOverviewStats {
  recipesTotal: number;
  recipesPublished: number;
  recipesDraft: number;
  usersTotal: number;
  commentsPending: number;
  commentsHidden: number;
  aiRequestsToday: number;
  aiRequestsTotal: number;
}

export interface AdminUsageDailyPoint {
  day: string;
  match: number;
  suggest: number;
  recognize: number;
  errors: number;
  tokens: number;
}

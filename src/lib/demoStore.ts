import type { Ingredient, Recipe, RecipeComment, SavedAiSuggestion, ShoppingList, AdminAiUsageRow, AppUser } from '@/types';
import { seedRecipes } from '@/data/recipes';
import { AppError } from '@/lib/errors';

/**
 * Local persistence helpers for DEMO MODE (when Supabase is not configured).
 * Everything is namespaced under `gk.v1.*` and stored in this browser only.
 */

const PREFIX = 'gk.v1.';

export const STORE_KEYS = {
  session: 'session',
  users: 'users',
  catalog: 'catalog',
  customIngredients: 'custom-ingredients',
  comments: 'comments',
  commentsSeeded: 'comments-seeded',
  ratings: 'ratings',
  favorites: 'favorites',
  lists: 'lists',
  suggestions: 'suggestions',
  aiUsage: 'ai-usage',
  premiumRequests: 'premium-requests',
} as const;

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage may be full or blocked (private mode); demo mode degrades gracefully.
  }
}

export function removeStore(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/* ----------------------------- demo accounts ----------------------------- */

export interface DemoUserRecord extends AppUser {
  passwordHash: string;
  passwordSalt: string;
}

export const DEMO_USERS = {
  admin: { email: 'admin@georgiankitchen.demo', password: 'demo1234', id: 'user-demo-admin' },
  guest: { email: 'guest@georgiankitchen.demo', password: 'demo1234', id: 'user-demo-guest' },
} as const;

export function toAppUser(record: DemoUserRecord): AppUser {
  const { passwordHash: _hash, passwordSalt: _salt, ...user } = record;
  return user;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

/** Derive a PBKDF2-SHA256 hash for a demo password (browser-local only). */
export async function hashDemoPassword(password: string, saltB64: string): Promise<string> {
  const encoder = new TextEncoder();
  const salt = Uint8Array.from(atob(saltB64), (char) => char.charCodeAt(0));
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' }, key, 256);
    return bytesToBase64(new Uint8Array(bits));
  }
  // Fallback for insecure contexts where SubtleCrypto is unavailable (demo only).
  const input = `${saltB64}:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    h1 = Math.imul(h1 ^ input.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + input.charCodeAt(i), 2654435761) >>> 0;
  }
  return `fallback-${h1.toString(16)}-${h2.toString(16)}`;
}

export function randomSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return bytesToBase64(bytes);
}

async function buildSeedUser(
  base: { id: string; email: string; password: string },
  displayName: string,
  role: AppUser['role'],
  plan: AppUser['plan'],
): Promise<DemoUserRecord> {
  const passwordSalt = randomSalt();
  const passwordHash = await hashDemoPassword(base.password, passwordSalt);
  return {
    id: base.id,
    email: base.email,
    displayName,
    role,
    plan,
    preferredLocale: 'ka',
    avatarUrl: null,
    createdAt: '2026-09-01T09:00:00.000Z',
    passwordHash,
    passwordSalt,
  };
}

let seedPromise: Promise<DemoUserRecord[]> | null = null;

/** Read the demo accounts, seeding the two documented demo accounts on first use. */
export function ensureDemoUsers(): Promise<DemoUserRecord[]> {
  const existing = readStore<DemoUserRecord[] | null>(STORE_KEYS.users, null);
  if (Array.isArray(existing) && existing.length > 0) return Promise.resolve(existing);
  if (!seedPromise) {
    seedPromise = (async () => {
      const seeded = await Promise.all([
        buildSeedUser(DEMO_USERS.admin, 'Admin Demo', 'admin', 'premium'),
        buildSeedUser(DEMO_USERS.guest, 'Guest Reader', 'user', 'free'),
      ]);
      writeStore(STORE_KEYS.users, seeded);
      return seeded;
    })();
  }
  return seedPromise;
}

/** Resolve the signed-in demo account (or null) after seeding the demo accounts. */
export async function getDemoActor(): Promise<DemoUserRecord | null> {
  const userId = readDemoSession();
  if (!userId) return null;
  const users = await ensureDemoUsers();
  return users.find((user) => user.id === userId) ?? null;
}

/**
 * Demo-mode stand-in for server-side admin checks: mutations in demo mode
 * refuse to run unless the active demo session belongs to an admin account.
 */
export async function ensureDemoAdmin(): Promise<DemoUserRecord> {
  const actor = await getDemoActor();
  if (!actor || actor.role !== 'admin') throw new AppError('forbidden');
  return actor;
}

export function saveDemoUsers(users: DemoUserRecord[]): void {
  writeStore(STORE_KEYS.users, users);
}

/* ------------------------------- demo session ----------------------------- */

export function readDemoSession(): string | null {
  const session = readStore<{ userId?: string } | null>(STORE_KEYS.session, null);
  return session?.userId ?? null;
}

export function writeDemoSession(userId: string | null): void {
  if (userId) writeStore(STORE_KEYS.session, { userId });
  else removeStore(STORE_KEYS.session);
}

/* --------------------------------- catalog -------------------------------- */

/** Demo catalog: seed recipes overlaid with admin edits stored locally. */
export function getDemoCatalog(): Recipe[] {
  const stored = readStore<Recipe[] | null>(STORE_KEYS.catalog, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;
  return clone(seedRecipes);
}

export function setDemoCatalog(recipes: Recipe[]): void {
  writeStore(STORE_KEYS.catalog, recipes);
}

/* ------------------------------- ingredients ------------------------------ */

export function getDemoCustomIngredients(): Ingredient[] {
  return readStore<Ingredient[]>(STORE_KEYS.customIngredients, []);
}

export function addDemoCustomIngredient(ingredient: Ingredient): void {
  const custom = getDemoCustomIngredients();
  custom.push(ingredient);
  writeStore(STORE_KEYS.customIngredients, custom);
}

/* -------------------------------- comments -------------------------------- */

function seedComments(): RecipeComment[] {
  return [
    {
      id: 'demo-comment-1',
      recipeSlug: 'khinkali',
      userId: DEMO_USERS.guest.id,
      authorName: 'Guest Reader (demo)',
      body: 'Demo comment: I added an extra pinch of blue fenugreek to the filling and the dumplings smelled wonderful. Remember to keep the dough covered so it does not dry out.',
      status: 'published',
      createdAt: '2026-10-18T14:20:00.000Z',
    },
    {
      id: 'demo-comment-2',
      recipeSlug: 'adjarian-khachapuri',
      userId: DEMO_USERS.guest.id,
      authorName: 'Guest Reader (demo)',
      body: 'Demo comment: The boat shape is easier to make than it looks. I baked it on the lower rack so the base crisped before the cheese bubbled over.',
      status: 'published',
      createdAt: '2026-10-21T10:05:00.000Z',
    },
  ];
}

/** Demo comments seeded lazily; the seeded ones are clearly labelled as demo. */
export function ensureDemoComments(): RecipeComment[] {
  const seeded = readStore<boolean>(STORE_KEYS.commentsSeeded, false);
  const existing = readStore<RecipeComment[]>(STORE_KEYS.comments, []);
  if (!seeded) {
    const merged = [...seedComments(), ...existing];
    writeStore(STORE_KEYS.comments, merged);
    writeStore(STORE_KEYS.commentsSeeded, true);
    return merged;
  }
  return existing;
}

export function saveDemoComments(comments: RecipeComment[]): void {
  writeStore(STORE_KEYS.comments, comments);
}

/* --------------------------------- ratings -------------------------------- */

export interface DemoRatingRecord {
  userId: string;
  recipeId: string;
  score: number;
  updatedAt: string;
}

export function getDemoRatings(): DemoRatingRecord[] {
  return readStore<DemoRatingRecord[]>(STORE_KEYS.ratings, []);
}

export function saveDemoRatings(records: DemoRatingRecord[]): void {
  writeStore(STORE_KEYS.ratings, records);
}

/** Record a rating and return the recalculated summary for the recipe. */
export function applyDemoRating(
  recipe: Recipe,
  userId: string,
  score: number | null,
): { recipe: Recipe; average: number; count: number } {
  const records = getDemoRatings().filter((record) => !(record.recipeId === recipe.id && record.userId === userId));
  if (score !== null) {
    records.push({ userId, recipeId: recipe.id, score, updatedAt: new Date().toISOString() });
  }
  saveDemoRatings(records);

  const forRecipe = records.filter((record) => record.recipeId === recipe.id);
  const count = forRecipe.length;
  const average = count > 0 ? Math.round((forRecipe.reduce((sum, record) => sum + record.score, 0) / count) * 100) / 100 : 0;

  const catalog = getDemoCatalog().map((item) => (item.id === recipe.id ? { ...item, ratingAvg: average, ratingCount: count } : item));
  setDemoCatalog(catalog);
  const updated = catalog.find((item) => item.id === recipe.id) ?? { ...recipe, ratingAvg: average, ratingCount: count };
  return { recipe: updated, average, count };
}

/* -------------------------------- favorites ------------------------------- */

export function getDemoFavoritesMap(): Record<string, string[]> {
  return readStore<Record<string, string[]>>(STORE_KEYS.favorites, {});
}

export function setDemoFavoritesMap(map: Record<string, string[]>): void {
  writeStore(STORE_KEYS.favorites, map);
}

/* ------------------------------ shopping lists ---------------------------- */

export function getDemoListsMap(): Record<string, ShoppingList[]> {
  return readStore<Record<string, ShoppingList[]>>(STORE_KEYS.lists, {});
}

export function setDemoListsMap(map: Record<string, ShoppingList[]>): void {
  writeStore(STORE_KEYS.lists, map);
}

/* ----------------------------- saved AI ideas ----------------------------- */

export function getDemoSuggestionsMap(): Record<string, SavedAiSuggestion[]> {
  return readStore<Record<string, SavedAiSuggestion[]>>(STORE_KEYS.suggestions, {});
}

export function setDemoSuggestionsMap(map: Record<string, SavedAiSuggestion[]>): void {
  writeStore(STORE_KEYS.suggestions, map);
}

/* --------------------------------- AI usage ------------------------------- */

export function getDemoAiUsage(): AdminAiUsageRow[] {
  return readStore<AdminAiUsageRow[]>(STORE_KEYS.aiUsage, []);
}

export function saveDemoAiUsage(rows: AdminAiUsageRow[]): void {
  writeStore(STORE_KEYS.aiUsage, rows);
}

/* ---------------------------- premium requests ---------------------------- */

export interface PremiumRequest {
  email: string;
  userId: string | null;
  createdAt: string;
}

export function getPremiumRequests(): PremiumRequest[] {
  return readStore<PremiumRequest[]>(STORE_KEYS.premiumRequests, []);
}

export function addPremiumRequest(request: PremiumRequest): void {
  const list = getPremiumRequests();
  list.push(request);
  writeStore(STORE_KEYS.premiumRequests, list);
}

/** New unique id for demo records (uses crypto.randomUUID when available). */
export function newId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

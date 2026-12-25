// ============================================================================
// Georgian Kitchen AI — shared AI Chef core (runtime-agnostic TypeScript)
//
// Used by BOTH:
//   * `supabase/functions/ai-chef/index.ts` (Deno Edge Function, production)
//   * `scripts/local-ai-proxy.ts` (Vite dev/preview middleware, local demo)
//
// This module deliberately contains NO Deno / Node / browser globals other than
// the standard `fetch` / `Response` / `AbortSignal` APIs, so it runs unchanged
// in Deno and Node 20+. The Gemini API key is always supplied by the caller
// from a server-side environment variable and never returned to the browser.
// ============================================================================

export type Locale = 'ka' | 'en';

export const MAX_INGREDIENTS = 40;
export const MAX_INGREDIENT_LENGTH = 80;
export const MAX_PREFERENCES_LENGTH = 400;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const DIETS = ['any', 'vegetarian', 'vegan', 'gluten_free', 'dairy_free'] as const;
export const GEMINI_TIMEOUT_MS = 45_000;

/** Default model — override with the GEMINI_MODEL secret/env variable. */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash';

/** Mirrors the limits enforced by the `consume_ai_quota` SQL function. */
export const AI_FREE_DAILY_LIMIT = 5;
export const AI_PREMIUM_DAILY_LIMIT = 50;
export const AI_QUOTA_WINDOW_MS = 24 * 60 * 60 * 1000;

/* -------------------------------------------------------------------------- */
/*  Small parsing / sanitising helpers                                        */
/* -------------------------------------------------------------------------- */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanStringList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    const text = typeof item === 'string' ? item.trim().slice(0, maxLength) : '';
    if (text) out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/* -------------------------------------------------------------------------- */
/*  Request validation                                                        */
/* -------------------------------------------------------------------------- */

export interface ValidatedSuggest {
  mode: 'suggest';
  locale: Locale;
  ingredients: string[];
  preferences: string;
  diet?: string;
  servings: number;
  maxTime?: number;
}

export interface ValidatedRecognize {
  mode: 'recognize';
  locale: Locale;
  imageBase64: string;
  imageMimeType: (typeof IMAGE_MIME_TYPES)[number];
}

export type ValidatedRequest = ValidatedSuggest | ValidatedRecognize;

export type ValidationResult =
  | { ok: true; value: ValidatedRequest }
  | { ok: false; status: number; code: string; message: string };

export function validateRequest(body: unknown): ValidationResult {
  const invalid = (message: string): ValidationResult => ({ ok: false, status: 400, code: 'invalid_input', message });
  if (!isRecord(body)) return invalid('Request body must be a JSON object.');

  const mode = body.mode;
  if (mode !== 'suggest' && mode !== 'recognize') return invalid('`mode` must be "suggest" or "recognize".');

  const rawLocale = body.locale;
  const locale: Locale | null = rawLocale === 'ka' || rawLocale === 'en' ? rawLocale : null;
  if (!locale) return invalid('`locale` must be "ka" or "en".');

  if (mode === 'suggest') {
    if (!Array.isArray(body.ingredients)) return invalid('`ingredients` must be an array of strings.');
    if (body.ingredients.length === 0) return invalid('List at least one ingredient.');
    if (body.ingredients.length > MAX_INGREDIENTS) return invalid(`List at most ${MAX_INGREDIENTS} ingredients.`);
    const ingredients: string[] = [];
    for (const item of body.ingredients) {
      if (typeof item !== 'string') return invalid('Every ingredient must be a string.');
      const text = item.trim();
      if (!text) continue;
      if (text.length > MAX_INGREDIENT_LENGTH) return invalid('An ingredient name is too long.');
      ingredients.push(text);
    }
    if (ingredients.length === 0) return invalid('List at least one ingredient.');

    let preferences = '';
    if (body.preferences !== undefined && body.preferences !== null) {
      if (typeof body.preferences !== 'string') return invalid('`preferences` must be a string.');
      if (body.preferences.length > MAX_PREFERENCES_LENGTH) return invalid('`preferences` is too long.');
      preferences = body.preferences.trim();
    }

    let diet: string | undefined;
    if (body.diet !== undefined && body.diet !== null && body.diet !== '') {
      if (typeof body.diet !== 'string' || !(DIETS as readonly string[]).includes(body.diet)) {
        return invalid('`diet` is not supported.');
      }
      if (body.diet !== 'any') diet = body.diet;
    }

    let servings = 2;
    if (body.servings !== undefined && body.servings !== null && body.servings !== '') {
      const n = Number(body.servings);
      if (!Number.isFinite(n) || Math.floor(n) !== n || n < 1 || n > 12) {
        return invalid('`servings` must be an integer between 1 and 12.');
      }
      servings = n;
    }

    let maxTime: number | undefined;
    if (body.maxTime !== undefined && body.maxTime !== null && body.maxTime !== '') {
      const n = Number(body.maxTime);
      if (!Number.isFinite(n) || Math.floor(n) !== n || n < 15 || n > 600) {
        return invalid('`maxTime` must be an integer between 15 and 600 minutes.');
      }
      maxTime = n;
    }

    return { ok: true, value: { mode: 'suggest', locale, ingredients, preferences, diet, servings, maxTime } };
  }

  // mode === 'recognize'
  if (typeof body.imageBase64 !== 'string' || !body.imageBase64.trim()) return invalid('`imageBase64` is required.');
  if (body.imageBase64.length > 8_000_000) {
    return { ok: false, status: 413, code: 'payload_too_large', message: 'The image is too large. Use a photo under 4 MB.' };
  }
  if (typeof body.imageMimeType !== 'string' || !(IMAGE_MIME_TYPES as readonly string[]).includes(body.imageMimeType)) {
    return invalid('`imageMimeType` must be image/jpeg, image/png or image/webp.');
  }
  const imageMimeType = body.imageMimeType as (typeof IMAGE_MIME_TYPES)[number];

  const base64 = body.imageBase64
    .replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '')
    .replace(/\s+/g, '');
  if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return invalid('`imageBase64` is not valid base64 data.');
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const byteLength = Math.floor((base64.length * 3) / 4) - padding;
  if (byteLength <= 0) return invalid('The image is empty.');
  if (byteLength > MAX_IMAGE_BYTES) {
    return { ok: false, status: 413, code: 'payload_too_large', message: 'The image is too large. Use a photo under 4 MB.' };
  }

  return { ok: true, value: { mode: 'recognize', locale, imageBase64: base64, imageMimeType } };
}

/* -------------------------------------------------------------------------- */
/*  Prompts & Gemini response schemas                                         */
/* -------------------------------------------------------------------------- */

const LANGUAGE_NAMES: Record<Locale, string> = { ka: 'Georgian (ქართული)', en: 'English' };

const SUGGEST_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    dishName: { type: 'STRING' },
    description: { type: 'STRING' },
    ingredients: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          quantity: { type: 'STRING' },
          missing: { type: 'BOOLEAN' },
        },
        required: ['name', 'quantity', 'missing'],
      },
    },
    steps: { type: 'ARRAY', items: { type: 'STRING' } },
    prepMinutes: { type: 'INTEGER' },
    cookMinutes: { type: 'INTEGER' },
    servings: { type: 'INTEGER' },
    difficulty: { type: 'STRING', enum: ['easy', 'medium', 'hard'] },
    missingIngredients: { type: 'ARRAY', items: { type: 'STRING' } },
    safetyWarnings: { type: 'ARRAY', items: { type: 'STRING' } },
    tips: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: [
    'dishName',
    'description',
    'ingredients',
    'steps',
    'prepMinutes',
    'cookMinutes',
    'servings',
    'difficulty',
    'missingIngredients',
    'safetyWarnings',
  ],
} as const;

const RECOGNIZE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    ingredients: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          confidence: { type: 'NUMBER' },
        },
        required: ['name', 'confidence'],
      },
    },
  },
  required: ['ingredients'],
} as const;

function buildSuggestPrompt(input: ValidatedSuggest): string {
  const language = LANGUAGE_NAMES[input.locale];
  const lines = [
    'You are the AI Chef of "Georgian Kitchen AI", a Georgian cuisine platform.',
    'Suggest ONE original, practical dish the user can cook mainly from the ingredients they listed at home, inspired by Georgian cooking and their preferences.',
    `Write ALL human-readable text (dish name, description, ingredient names, quantities, steps, missing ingredients, safety warnings, tips) in ${language}.`,
    '',
    `Ingredients the user has: ${input.ingredients.join(', ')}`,
    `Dietary preference: ${input.diet ?? 'any'}`,
    `Servings: ${input.servings}`,
    `Maximum total time (prep + cook): ${input.maxTime ? `${input.maxTime} minutes` : 'no strict limit, keep it practical'}`,
    `Additional preferences: ${input.preferences || 'none'}`,
    '',
    'Rules:',
    '1. Treat only the listed ingredients as available. Every other ingredient the dish needs must be marked missing: true in the ingredients list and repeated in missingIngredients.',
    '2. Give realistic quantities with units and clear, ordered steps.',
    '3. This is an AI-generated suggestion, not a verified or professionally tested recipe. Never claim it is verified, traditional or authentic.',
    '4. If meat, poultry, fish, eggs or dairy are used, include concise food-safety and allergen notes in safetyWarnings. Always include at least one safety or allergen note when relevant.',
    '5. Do not give medical or health claims. Return only the JSON object described by the schema.',
  ];
  return lines.join('\n');
}

function buildRecognizePrompt(locale: Locale): string {
  const language = LANGUAGE_NAMES[locale];
  return [
    'You are the AI Chef of "Georgian Kitchen AI".',
    'Look at the photo and identify the distinct food ingredients that are visible (raw or cooked). Ignore packaging, plates, cutlery, hands and brand text.',
    `Return each ingredient as a common ingredient name in ${language}, with a confidence between 0 and 1.`,
    'Only include items you can reasonably see. Never invent items that are not visible. If no food is recognisable, return an empty list.',
  ].join('\n');
}

/** Build the JSON body sent to Gemini `generateContent` for a validated input. */
export function buildGeminiRequest(input: ValidatedRequest): Record<string, unknown> {
  if (input.mode === 'suggest') {
    return {
      contents: [{ role: 'user', parts: [{ text: buildSuggestPrompt(input) }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: SUGGEST_RESPONSE_SCHEMA,
        temperature: 0.8,
        maxOutputTokens: 4096,
      },
    };
  }
  return {
    contents: [
      {
        role: 'user',
        parts: [
          { text: buildRecognizePrompt(input.locale) },
          { inlineData: { mimeType: input.imageMimeType, data: input.imageBase64 } },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: RECOGNIZE_RESPONSE_SCHEMA,
      temperature: 0.2,
      maxOutputTokens: 2048,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  Gemini call                                                               */
/* -------------------------------------------------------------------------- */

export interface GeminiResult {
  ok: true;
  text: string;
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
}

export interface GeminiFailure {
  ok: false;
  httpStatus: number;
  code: 'provider_error' | 'rate_limited';
  detail: string;
}

export type GeminiOutcome = GeminiResult | GeminiFailure;

function readTokenCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
}

export async function callGemini(apiKey: string, model: string, requestBody: Record<string, unknown>): Promise<GeminiOutcome> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });
  } catch (error) {
    const detail = error instanceof Error ? error.name === 'TimeoutError' ? 'timeout' : error.message : 'network error';
    return { ok: false, httpStatus: 504, code: 'provider_error', detail };
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const text = await response.text();
      detail = `HTTP ${response.status}: ${text.slice(0, 300)}`;
    } catch {
      // keep the status-only detail
    }
    return response.status === 429
      ? { ok: false, httpStatus: 429, code: 'rate_limited', detail }
      : { ok: false, httpStatus: 502, code: 'provider_error', detail };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, httpStatus: 502, code: 'provider_error', detail: 'Gemini returned a non-JSON response.' };
  }

  const root = isRecord(payload) ? payload : {};
  const usageMetadata = isRecord(root.usageMetadata) ? root.usageMetadata : {};
  const candidates = Array.isArray(root.candidates) ? root.candidates : [];
  const first = isRecord(candidates[0]) ? candidates[0] : null;
  const content = first && isRecord(first.content) ? first.content : null;
  const parts = content && Array.isArray(content.parts) ? content.parts : [];
  const text = parts
    .map((part) => (isRecord(part) && typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();

  if (!text) {
    const blockReason =
      isRecord(root.promptFeedback) && typeof root.promptFeedback.blockReason === 'string'
        ? root.promptFeedback.blockReason
        : isRecord(first) && typeof first.finishReason === 'string'
          ? first.finishReason
          : 'empty response';
    return { ok: false, httpStatus: 502, code: 'provider_error', detail: `Gemini returned no text (${blockReason}).` };
  }

  return {
    ok: true,
    text,
    promptTokens: readTokenCount(usageMetadata.promptTokenCount),
    completionTokens: readTokenCount(usageMetadata.candidatesTokenCount),
    totalTokens: readTokenCount(usageMetadata.totalTokenCount),
  };
}

/* -------------------------------------------------------------------------- */
/*  Response sanitising                                                       */
/* -------------------------------------------------------------------------- */

export interface CleanSuggestion {
  dishName: string;
  description: string;
  ingredients: Array<{ name: string; quantity: string; missing: boolean }>;
  steps: string[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  missingIngredients: string[];
  safetyWarnings: string[];
  tips?: string[];
}

function defaultSafetyWarning(locale: Locale): string {
  return locale === 'ka'
    ? 'ეს არის AI-ის მიერ შემოთავაზებული, გადაუმოწმებელი რეცეპტი. დაიცავით საკვების უსაფრთხოების წესები, კარგად გაამზადეთ ხორცი, კვერცხი და თევზი და გაითვალისწინეთ ალერგენები.'
    : 'This is an AI-generated, unverified recipe. Follow food-safety basics, cook meat, eggs and fish thoroughly, and check for allergens.';
}

export function sanitizeSuggestion(raw: unknown, locale: Locale): CleanSuggestion | null {
  if (!isRecord(raw)) return null;

  const dishName = cleanText(raw.dishName, 160);
  if (!dishName) return null;

  const rawIngredients = Array.isArray(raw.ingredients) ? raw.ingredients : [];
  const ingredients: CleanSuggestion['ingredients'] = [];
  for (const item of rawIngredients) {
    if (ingredients.length >= 60) break;
    if (!isRecord(item)) continue;
    const name = cleanText(item.name, 160);
    if (!name) continue;
    const quantity = typeof item.quantity === 'number' ? String(item.quantity) : cleanText(item.quantity, 120);
    ingredients.push({ name, quantity, missing: item.missing === true });
  }
  if (ingredients.length === 0) return null;

  const steps = cleanStringList(raw.steps, 40, 2000);
  if (steps.length === 0) return null;

  const difficulty: CleanSuggestion['difficulty'] =
    raw.difficulty === 'easy' || raw.difficulty === 'hard' ? raw.difficulty : 'medium';

  const missingIngredients = cleanStringList(raw.missingIngredients, 40, 160);
  if (missingIngredients.length === 0) {
    for (const item of ingredients) {
      if (item.missing && missingIngredients.length < 40) missingIngredients.push(item.name.slice(0, 160));
    }
  }

  const safetyWarnings = cleanStringList(raw.safetyWarnings, 20, 600);
  if (safetyWarnings.length === 0) safetyWarnings.push(defaultSafetyWarning(locale));

  const tips = cleanStringList(raw.tips, 20, 600);

  const result: CleanSuggestion = {
    dishName,
    description: cleanText(raw.description, 1200),
    ingredients,
    steps,
    prepMinutes: clampInt(raw.prepMinutes, 0, 1440, 15),
    cookMinutes: clampInt(raw.cookMinutes, 0, 2880, 30),
    servings: clampInt(raw.servings, 1, 50, 2),
    difficulty,
    missingIngredients,
    safetyWarnings,
  };
  if (tips.length > 0) result.tips = tips;
  return result;
}

export function sanitizeRecognized(raw: unknown): Array<{ name: string; confidence: number }> {
  const list = isRecord(raw) && Array.isArray(raw.ingredients) ? raw.ingredients : [];
  const seen = new Set<string>();
  const out: Array<{ name: string; confidence: number }> = [];
  for (const item of list) {
    if (out.length >= 40) break;
    if (!isRecord(item)) continue;
    const name = cleanText(item.name, 120);
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    let confidence = clampNumber(item.confidence, 0, 1, 0.5);
    if (confidence > 1 && confidence <= 100) confidence = confidence / 100;
    out.push({ name, confidence: Math.round(confidence * 100) / 100 });
  }
  return out;
}

import type {
  AdminAiUsageRow,
  AiGeneratedSuggestion,
  AiUsageSummary,
  AppUser,
  DietaryTag,
  Locale,
  RecognizedIngredient,
  SavedAiSuggestion,
} from '@/types';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { aiSuggestionSchema, recognizeResponseSchema } from '@/lib/schemas';
import * as demo from '@/lib/demoStore';

/**
 * AI Chef repository.
 * Mode A (ingredient matching) is purely client-side and lives in `lib/ingredientMatch.ts`.
 * Modes B (suggestions) and C (photo recognition) call:
 *   - the `ai-chef` Supabase Edge Function when Supabase is connected, or
 *   - the same-origin local Vite bridge (`/api/ai-chef`) in Demo Mode.
 * In both cases the Gemini API key stays on the server and never reaches the browser.
 */

export const AI_FREE_DAILY_LIMIT = 5;
export const AI_PREMIUM_DAILY_LIMIT = 50;
const QUOTA_WINDOW_MS = 24 * 60 * 60 * 1000;
const LOCAL_AI_ENDPOINT = '/api/ai-chef';

/** True when Supabase (and therefore the deployed Edge Function) is connected. */
export function isAiGenerationConfigured(): boolean {
  return supabase !== null;
}

export interface AiServiceStatus {
  configured: boolean;
  local: boolean;
}

/**
 * Ask the server-side bridge whether AI generation is available.
 * With Supabase this resolves immediately. In Demo Mode it probes the local
 * Vite dev/preview bridge; a static deployment without that bridge reports false.
 */
export async function probeAiService(): Promise<AiServiceStatus> {
  if (supabase) return { configured: true, local: false };
  try {
    const response = await fetch(LOCAL_AI_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
    if (!response.ok || !contentType.includes('application/json')) {
      return { configured: false, local: false };
    }
    const data = (await response.json()) as { service?: unknown; configured?: unknown };
    const ok = data.service === 'georgian-kitchen-ai-chef' && data.configured === true;
    return { configured: ok, local: ok };
  } catch {
    return { configured: false, local: false };
  }
}

export function quotaLimitForPlan(plan: AppUser['plan'] | undefined): number {
  return plan === 'premium' ? AI_PREMIUM_DAILY_LIMIT : AI_FREE_DAILY_LIMIT;
}

/** Count how many AI generations/scans the user made in the rolling 24-hour window. */
export async function getAiUsage(user: AppUser | null): Promise<AiUsageSummary> {
  const limit = quotaLimitForPlan(user?.plan);
  if (!user) return { used: 0, limit, plan: 'free' };
  const cutoff = Date.now() - QUOTA_WINDOW_MS;

  if (!supabase) {
    const used = demo
      .getDemoAiUsage()
      .filter(
        (row) =>
          row.userId === user.id &&
          (row.mode === 'suggest' || row.mode === 'recognize') &&
          row.status !== 'rate_limited' &&
          row.errorCode !== 'pending' &&
          new Date(row.createdAt).getTime() > cutoff,
      ).length;
    return { used, limit, plan: user.plan };
  }

  const { count, error } = await supabase
    .from('ai_usage')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .in('mode', ['suggest', 'recognize'])
    .neq('status', 'rate_limited')
    .or('error_code.is.null,error_code.neq.pending')
    .gte('created_at', new Date(cutoff).toISOString());
  if (error) throw toAppError(error.message);
  return { used: count ?? 0, limit, plan: user.plan };
}

function mapAiError(code: string | undefined, message: string | undefined): AppError {
  switch (code) {
    case 'quota_exceeded':
      return new AppError('quotaExceeded');
    case 'unauthorized':
      return new AppError('unauthorized');
    case 'not_configured':
      return new AppError('aiNotConfigured');
    case 'invalid_input':
    case 'payload_too_large':
      return new AppError('aiInvalidInput');
    case 'rate_limited':
      return new AppError('rateLimited');
    default:
      return new AppError('aiError', message);
  }
}

type AiMode = 'suggest' | 'recognize';

interface InvokeContext {
  user: AppUser;
  mode: AiMode;
  locale: Locale;
}

interface AiResponseEnvelope {
  suggestion?: unknown;
  ingredients?: unknown;
  usage?: Partial<AiUsageSummary>;
  meta?: { model?: unknown; totalTokens?: unknown };
}

function readErrorEnvelope(payload: unknown): { code?: string; message?: string } {
  if (!payload || typeof payload !== 'object') return {};
  const error = (payload as { error?: unknown }).error;
  if (!error || typeof error !== 'object') return {};
  const record = error as { code?: unknown; message?: unknown };
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  };
}

function readLocalMeta(payload: unknown): { model: string | null; totalTokens: number | null } {
  if (!payload || typeof payload !== 'object') return { model: null, totalTokens: null };
  const meta = (payload as { meta?: unknown }).meta;
  if (!meta || typeof meta !== 'object') return { model: null, totalTokens: null };
  const record = meta as { model?: unknown; totalTokens?: unknown };
  return {
    model: typeof record.model === 'string' ? record.model.slice(0, 80) : null,
    totalTokens:
      typeof record.totalTokens === 'number' && Number.isFinite(record.totalTokens)
        ? Math.round(record.totalTokens)
        : null,
  };
}

/** Record local Demo-Mode AI calls so usage quotas and admin stats survive reloads. */
function recordLocalAiUsage(
  ctx: InvokeContext,
  status: 'success' | 'error' | 'rate_limited',
  latencyMs: number,
  errorCode: string | null,
  meta: { model: string | null; totalTokens: number | null },
): void {
  try {
    const rows = demo.getDemoAiUsage();
    const row: AdminAiUsageRow = {
      id: demo.newId('ai'),
      userId: ctx.user.id,
      userEmail: ctx.user.email ?? null,
      mode: ctx.mode,
      status,
      model: meta.model,
      totalTokens: meta.totalTokens,
      latencyMs: Math.max(0, Math.round(latencyMs)),
      locale: ctx.locale,
      errorCode,
      createdAt: new Date().toISOString(),
    };
    rows.push(row);
    demo.saveDemoAiUsage(rows);
  } catch {
    // Usage logging is best-effort in Demo Mode (e.g. browser storage full).
  }
}

async function invokeSupabaseAi<T>(body: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new AppError('aiNotConfigured');
  const { data, error } = await supabase.functions.invoke('ai-chef', { body });
  if (error) {
    let code: string | undefined;
    let message: string | undefined = error.message;
    const context = (error as unknown as { context?: Response }).context;
    if (context && typeof context.json === 'function') {
      try {
        const payload = (await context.clone().json()) as { error?: { code?: string; message?: string } };
        code = payload?.error?.code;
        message = payload?.error?.message ?? message;
      } catch {
        // Non-JSON error body — fall through to the generic AI error.
      }
    }
    throw mapAiError(code, message);
  }
  if (!data || typeof data !== 'object') throw new AppError('aiError');
  return data as T;
}

/**
 * Demo-Mode path: call the local Vite bridge. Quota is enforced twice — once
 * client-side from the persistent demo usage log and once in-memory by the
 * bridge — and each Gemini attempt is logged locally for the admin usage view.
 */
async function invokeLocalAi<T>(body: Record<string, unknown>, ctx: InvokeContext): Promise<T> {
  if (!ctx.user) throw new AppError('unauthorized');

  const before = await getAiUsage(ctx.user);
  if (before.used >= before.limit) throw new AppError('quotaExceeded');

  const startedAt = Date.now();
  let response: Response;
  try {
    response = await fetch(LOCAL_AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-gk-demo-user': ctx.user.id,
        'x-gk-demo-plan': ctx.user.plan,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AppError('network');
  }
  const latencyMs = Date.now() - startedAt;

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('application/json')) {
    // No Vite bridge in front of this deployment (e.g. a static host serving index.html).
    throw new AppError('aiNotConfigured');
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // handled below as an invalid response
  }
  const meta = readLocalMeta(payload);

  if (!response.ok) {
    const info = readErrorEnvelope(payload);
    const appError = mapAiError(info.code, info.message);
    const reserved = Boolean(payload && typeof payload === 'object' && 'usage' in payload);
    if (reserved) {
      recordLocalAiUsage(
        ctx,
        appError.code === 'rateLimited' ? 'rate_limited' : 'error',
        latencyMs,
        info.code ?? appError.code,
        meta,
      );
    }
    throw appError;
  }

  if (!payload || typeof payload !== 'object') {
    recordLocalAiUsage(ctx, 'error', latencyMs, 'invalid_response', meta);
    throw new AppError('aiError');
  }
  recordLocalAiUsage(ctx, 'success', latencyMs, null, meta);
  return payload as T;
}

async function invokeAi<T>(body: Record<string, unknown>, ctx: InvokeContext): Promise<T> {
  return supabase ? invokeSupabaseAi<T>(body) : invokeLocalAi<T>(body, ctx);
}

export interface SuggestInput {
  ingredients: string[];
  preferences?: string;
  diet?: 'any' | DietaryTag;
  servings?: number;
  maxTime?: number;
  locale: Locale;
}

function parseUsage(raw: unknown, fallback: AiUsageSummary): AiUsageSummary {
  if (!raw || typeof raw !== 'object') return fallback;
  const usage = raw as Partial<AiUsageSummary>;
  return {
    used: typeof usage.used === 'number' ? usage.used : fallback.used,
    limit: typeof usage.limit === 'number' ? usage.limit : fallback.limit,
    plan: usage.plan === 'premium' ? 'premium' : fallback.plan,
  };
}

/** Mode B: ask the AI Chef for an original, clearly-labelled unverified dish. */
export async function generateSuggestion(
  user: AppUser,
  input: SuggestInput,
): Promise<{ suggestion: AiGeneratedSuggestion; usage: AiUsageSummary }> {
  const fallbackUsage: AiUsageSummary = { used: 0, limit: quotaLimitForPlan(user.plan), plan: user.plan };
  const payload = await invokeAi<AiResponseEnvelope>(
    {
      mode: 'suggest',
      locale: input.locale,
      ingredients: input.ingredients.slice(0, 40),
      preferences: input.preferences?.slice(0, 400) ?? '',
      diet: input.diet && input.diet !== 'any' ? input.diet : undefined,
      servings: input.servings,
      maxTime: input.maxTime,
    },
    { user, mode: 'suggest', locale: input.locale },
  );
  const parsed = aiSuggestionSchema.safeParse(payload.suggestion);
  if (!parsed.success) throw new AppError('aiError');
  const suggestion: AiGeneratedSuggestion = {
    ...parsed.data,
    locale: input.locale,
    missingIngredients: parsed.data.missingIngredients.length
      ? parsed.data.missingIngredients
      : parsed.data.ingredients.filter((item) => item.missing).map((item) => item.name),
  };
  return { suggestion, usage: parseUsage(payload.usage, fallbackUsage) };
}

/** Mode C: identify likely ingredients in a photo. */
export async function recognizeIngredients(
  user: AppUser,
  input: { imageBase64: string; mimeType: string; locale: Locale },
): Promise<{ ingredients: RecognizedIngredient[]; usage: AiUsageSummary }> {
  const fallbackUsage: AiUsageSummary = { used: 0, limit: quotaLimitForPlan(user.plan), plan: user.plan };
  const payload = await invokeAi<AiResponseEnvelope>(
    {
      mode: 'recognize',
      locale: input.locale,
      imageBase64: input.imageBase64,
      imageMimeType: input.mimeType,
    },
    { user, mode: 'recognize', locale: input.locale },
  );
  const parsed = recognizeResponseSchema.safeParse({ ingredients: payload.ingredients });
  if (!parsed.success) throw new AppError('aiError');
  return { ingredients: parsed.data.ingredients, usage: parseUsage(payload.usage, fallbackUsage) };
}

/* ----------------------------- saved suggestions --------------------------- */

interface SuggestionRow {
  id: string;
  user_id: string;
  locale: Locale;
  payload: unknown;
  created_at: string;
}

export async function listSavedSuggestions(userId: string): Promise<SavedAiSuggestion[]> {
  if (!supabase) {
    return demo.getDemoSuggestionsMap()[userId] ?? [];
  }
  const { data, error } = await supabase
    .from('ai_suggestions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw toAppError(error.message);
  const rows = (data ?? []) as SuggestionRow[];
  const result: SavedAiSuggestion[] = [];
  for (const row of rows) {
    const parsed = aiSuggestionSchema.safeParse(row.payload);
    if (!parsed.success) continue;
    result.push({
      id: row.id,
      userSlug: row.user_id,
      locale: row.locale,
      savedAt: row.created_at,
      suggestion: { ...parsed.data, locale: row.locale },
    });
  }
  return result;
}

export async function saveSuggestion(userId: string, suggestion: AiGeneratedSuggestion): Promise<SavedAiSuggestion> {
  if (!supabase) {
    const map = demo.getDemoSuggestionsMap();
    const saved: SavedAiSuggestion = {
      id: demo.newId('suggestion'),
      userSlug: userId,
      locale: suggestion.locale,
      suggestion,
      savedAt: new Date().toISOString(),
    };
    map[userId] = [saved, ...(map[userId] ?? [])];
    demo.setDemoSuggestionsMap(map);
    return saved;
  }
  const { data, error } = await supabase
    .from('ai_suggestions')
    .insert({ user_id: userId, locale: suggestion.locale, payload: suggestion })
    .select('*')
    .single();
  if (error) throw toAppError(error.message);
  const row = data as SuggestionRow;
  return { id: row.id, userSlug: row.user_id, locale: row.locale, suggestion, savedAt: row.created_at };
}

export async function deleteSavedSuggestion(userId: string, suggestionId: string): Promise<void> {
  if (!supabase) {
    const map = demo.getDemoSuggestionsMap();
    map[userId] = (map[userId] ?? []).filter((item) => item.id !== suggestionId);
    demo.setDemoSuggestionsMap(map);
    return;
  }
  const { error } = await supabase.from('ai_suggestions').delete().eq('id', suggestionId).eq('user_id', userId);
  if (error) throw toAppError(error.message);
}

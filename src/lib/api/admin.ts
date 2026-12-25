import type { AdminAiUsageRow, AdminOverviewStats, AdminUsageDailyPoint, AiMode } from '@/types';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import * as demo from '@/lib/demoStore';
import { adminListUsers } from './auth';

/** Admin-only analytics and AI usage reporting. */

export interface AdminUsageData {
  daily: AdminUsageDailyPoint[];
  recent: AdminAiUsageRow[];
  errors: AdminAiUsageRow[];
  /** True when the numbers are illustrative demo data rather than real records. */
  illustrative: boolean;
}

export async function getAdminOverview(): Promise<AdminOverviewStats> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    const [users, comments] = await Promise.all([adminListUsers(), Promise.resolve(demo.ensureDemoComments())]);
    const catalog = demo.getDemoCatalog();
    const usage = demo.getDemoAiUsage();
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return {
      recipesTotal: catalog.length,
      recipesPublished: catalog.filter((recipe) => recipe.status === 'published').length,
      recipesDraft: catalog.filter((recipe) => recipe.status === 'draft').length,
      usersTotal: users.length,
      commentsPending: comments.filter((comment) => comment.status === 'pending').length,
      commentsHidden: comments.filter((comment) => comment.status === 'hidden').length,
      aiRequestsToday: usage.filter((row) => new Date(row.createdAt).getTime() >= cutoff && row.status !== 'rate_limited').length,
      aiRequestsTotal: usage.length,
    };
  }

  const countOf = async (table: string, apply?: (query: ReturnType<typeof buildQuery>) => ReturnType<typeof buildQuery>): Promise<number> => {
    let query = buildQuery(table);
    if (apply) query = apply(query);
    const { count, error } = await query;
    if (error) throw toAppError(error.message);
    return count ?? 0;
  };
  const buildQuery = (table: string) => supabase!.from(table).select('id', { count: 'exact', head: true });
  const cutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [
    recipesTotal,
    recipesPublished,
    recipesDraft,
    usersTotal,
    commentsPending,
    commentsHidden,
    aiRequestsToday,
    aiRequestsTotal,
  ] = await Promise.all([
    countOf('recipes'),
    countOf('recipes', (q) => q.eq('status', 'published')),
    countOf('recipes', (q) => q.eq('status', 'draft')),
    countOf('profiles'),
    countOf('comments', (q) => q.eq('status', 'pending')),
    countOf('comments', (q) => q.eq('status', 'hidden')),
    countOf('ai_usage', (q) =>
      q.gte('created_at', cutoffIso).neq('status', 'rate_limited').or('error_code.is.null,error_code.neq.pending'),
    ),
    countOf('ai_usage'),
  ]);

  return {
    recipesTotal,
    recipesPublished,
    recipesDraft,
    usersTotal,
    commentsPending,
    commentsHidden,
    aiRequestsToday,
    aiRequestsTotal,
  };
}

/* --------------------------- illustrative demo data ------------------------ */

function pseudo(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildIllustrativeUsage(days: number): AdminUsageData {
  const daily: AdminUsageDailyPoint[] = [];
  const today = new Date();
  today.setUTCHours(12, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    const index = days - 1 - i;
    const weight = 0.65 + (index / Math.max(1, days - 1)) * 0.55;
    const total = Math.round((10 + pseudo(index + 3) * 16) * weight);
    const match = Math.round(total * (0.48 + pseudo(index + 11) * 0.1));
    const suggest = Math.round((total - match) * (0.55 + pseudo(index + 23) * 0.15));
    const recognize = Math.max(0, total - match - suggest);
    const errors = Math.round(total * (0.04 + pseudo(index + 31) * 0.07));
    daily.push({
      day: dayKey(date),
      match,
      suggest,
      recognize,
      errors,
      tokens: suggest * (520 + Math.round(pseudo(index + 41) * 240)) + recognize * (880 + Math.round(pseudo(index + 43) * 260)) + match * 0,
    });
  }

  const now = Date.now();
  const samples: Array<{ minutesAgo: number; email: string; userId: string; mode: AiMode; status: AdminAiUsageRow['status']; tokens: number | null; latency: number | null; error: string | null; locale: string }> = [
    { minutesAgo: 18, email: 'guest@georgiankitchen.demo', userId: demo.DEMO_USERS.guest.id, mode: 'suggest', status: 'success', tokens: 742, latency: 2140, error: null, locale: 'ka' },
    { minutesAgo: 54, email: 'admin@georgiankitchen.demo', userId: demo.DEMO_USERS.admin.id, mode: 'recognize', status: 'success', tokens: 1108, latency: 3260, error: null, locale: 'en' },
    { minutesAgo: 96, email: 'guest@georgiankitchen.demo', userId: demo.DEMO_USERS.guest.id, mode: 'suggest', status: 'success', tokens: 688, latency: 1980, error: null, locale: 'ka' },
    { minutesAgo: 140, email: 'guest@georgiankitchen.demo', userId: demo.DEMO_USERS.guest.id, mode: 'suggest', status: 'error', tokens: null, latency: 4120, error: 'provider_error', locale: 'en' },
    { minutesAgo: 205, email: 'admin@georgiankitchen.demo', userId: demo.DEMO_USERS.admin.id, mode: 'suggest', status: 'success', tokens: 815, latency: 2310, error: null, locale: 'en' },
    { minutesAgo: 260, email: 'guest@georgiankitchen.demo', userId: demo.DEMO_USERS.guest.id, mode: 'recognize', status: 'rate_limited', tokens: null, latency: 36, error: 'quota_exceeded', locale: 'ka' },
    { minutesAgo: 320, email: 'admin@georgiankitchen.demo', userId: demo.DEMO_USERS.admin.id, mode: 'recognize', status: 'success', tokens: 963, latency: 2890, error: null, locale: 'ka' },
    { minutesAgo: 410, email: 'guest@georgiankitchen.demo', userId: demo.DEMO_USERS.guest.id, mode: 'suggest', status: 'success', tokens: 705, latency: 2050, error: null, locale: 'ka' },
  ];

  const illustrativeRows: AdminAiUsageRow[] = samples.map((sample, index) => ({
    id: `demo-usage-${index + 1}`,
    userId: sample.userId,
    userEmail: sample.email,
    mode: sample.mode,
    status: sample.status,
    model: 'gemini-2.5-flash',
    totalTokens: sample.tokens,
    latencyMs: sample.latency,
    locale: sample.locale,
    errorCode: sample.error,
    createdAt: new Date(now - sample.minutesAgo * 60 * 1000).toISOString(),
  }));

  const realRows = demo.getDemoAiUsage();
  const recent = [...realRows, ...illustrativeRows].slice(0, 20);
  const errors = recent.filter((row) => row.status !== 'success').slice(0, 8);
  return { daily, recent, errors, illustrative: true };
}

/** Daily AI usage series + recent log rows for the admin dashboard. */
export async function getAdminUsage(days = 14): Promise<AdminUsageData> {
  const safeDays = Math.max(1, Math.min(60, Math.floor(days)));
  if (!supabase) {
    await demo.ensureDemoAdmin();
    return buildIllustrativeUsage(safeDays);
  }

  const [dailyResult, recentResult] = await Promise.all([
    supabase.rpc('admin_ai_usage_daily', { p_days: safeDays }),
    supabase.rpc('admin_ai_usage', { p_limit: 60 }),
  ]);
  if (dailyResult.error) throw toAppError(dailyResult.error.message);
  if (recentResult.error) throw toAppError(recentResult.error.message);

  const dailyRows = (dailyResult.data ?? []) as Array<{
    day: string;
    match: number | string;
    suggest: number | string;
    recognize: number | string;
    errors: number | string;
    tokens: number | string;
  }>;
  const daily: AdminUsageDailyPoint[] = dailyRows.map((row) => ({
    day: typeof row.day === 'string' ? row.day.slice(0, 10) : dayKey(new Date(row.day)),
    match: Number(row.match) || 0,
    suggest: Number(row.suggest) || 0,
    recognize: Number(row.recognize) || 0,
    errors: Number(row.errors) || 0,
    tokens: Number(row.tokens) || 0,
  }));

  const recentRows = (recentResult.data ?? []) as Array<{
    id: string;
    user_id: string;
    user_email: string | null;
    mode: AiMode;
    status: AdminAiUsageRow['status'];
    model: string | null;
    total_tokens: number | null;
    latency_ms: number | null;
    locale: string | null;
    error_code: string | null;
    created_at: string;
  }>;
  if (recentRows.length === 0 && daily.length === 0) {
    throw new AppError('forbidden');
  }
  const recent: AdminAiUsageRow[] = recentRows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    userEmail: row.user_email,
    mode: row.mode,
    status: row.status,
    model: row.model,
    totalTokens: row.total_tokens,
    latencyMs: row.latency_ms,
    locale: row.locale,
    errorCode: row.error_code,
    createdAt: row.created_at,
  }));
  return {
    daily,
    recent,
    errors: recent.filter((row) => row.status !== 'success').slice(0, 10),
    illustrative: false,
  };
}

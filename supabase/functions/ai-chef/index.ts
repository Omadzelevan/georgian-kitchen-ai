// ============================================================================
// Georgian Kitchen AI — `ai-chef` Supabase Edge Function (Deno)
//
// Modes
//   suggest   → an original, clearly-labelled *unverified* AI dish based on the
//               ingredients the user has at home (body: ingredients, preferences,
//               diet, servings, maxTime, locale)
//   recognize → identify likely ingredients in a fridge / pantry photo
//               (body: imageBase64, imageMimeType, locale)
//
// Security & quotas
//   * The caller's JWT is verified with Supabase Auth.
//   * Quota is reserved atomically through the `consume_ai_quota` RPC
//     (free: 5 / 24h, premium: 50 / 24h) and finalised with `finalize_ai_usage`.
//   * GEMINI_API_KEY never leaves this function. The browser only talks to
//     this endpoint with the public anon key + the user's access token.
//
// Required secrets (supabase secrets set ...):
//   GEMINI_API_KEY      — Google AI Studio / Gemini API key
//   GEMINI_MODEL        — optional, defaults to gemini-3.5-flash
//   ALLOWED_ORIGINS     — optional comma-separated list, defaults to *
//
// Response envelopes
//   success : { suggestion, usage: { used, limit, plan } }
//             { ingredients, usage: { used, limit, plan } }
//   failure : { error: { code, message }, usage? }
//   codes   : unauthorized | invalid_input | payload_too_large | not_configured |
//             quota_exceeded | rate_limited | provider_error | method_not_allowed
//
// All validation, prompt and sanitisation logic lives in `../_shared/ai-core.ts`
// and is shared with the local Vite dev/preview proxy (`scripts/local-ai-proxy.ts`).
// ============================================================================

import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  DEFAULT_GEMINI_MODEL,
  buildGeminiRequest,
  callGemini,
  isRecord,
  sanitizeRecognized,
  sanitizeSuggestion,
  validateRequest,
} from '../_shared/ai-core.ts';

/* -------------------------------------------------------------------------- */
/*  HTTP helpers                                                              */
/* -------------------------------------------------------------------------- */

function corsHeaders(req: Request): Record<string, string> {
  const configured = (Deno.env.get('ALLOWED_ORIGINS') ?? '*')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const origin = req.headers.get('origin') ?? '';
  const allowOrigin = configured.includes('*')
    ? '*'
    : configured.includes(origin)
      ? origin
      : configured[0] ?? 'null';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(req),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

interface ErrorPayload {
  error: { code: string; message: string };
  usage?: { used: number; limit: number; plan: string };
}

function errorBody(code: string, message: string, usage?: { used: number; limit: number; plan: string }): ErrorPayload {
  return usage ? { error: { code, message }, usage } : { error: { code, message } };
}

/* -------------------------------------------------------------------------- */
/*  Quota RPC parsing                                                         */
/* -------------------------------------------------------------------------- */

interface QuotaResult {
  allowed: boolean;
  used: number;
  limit: number;
  plan: string;
  reservation_id: string | null;
}

function readQuota(raw: unknown): QuotaResult | null {
  if (!isRecord(raw)) return null;
  const allowed = raw.allowed === true;
  const used = typeof raw.used === 'number' ? raw.used : Number(raw.used);
  const limit = typeof raw.limit === 'number' ? raw.limit : Number(raw.limit);
  const plan = raw.plan === 'premium' ? 'premium' : 'free';
  const reservationId = typeof raw.reservation_id === 'string' ? raw.reservation_id : null;
  if (!Number.isFinite(used) || !Number.isFinite(limit)) return null;
  return { allowed, used, limit, plan, reservation_id: reservationId };
}

/* -------------------------------------------------------------------------- */
/*  Main handler                                                              */
/* -------------------------------------------------------------------------- */

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== 'POST') {
    return jsonResponse(req, 405, errorBody('method_not_allowed', 'Use POST.'));
  }

  /* ----------------------------- 1. Authenticate ---------------------------- */
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse(req, 401, errorBody('unauthorized', 'Sign in to use the AI Chef.'));
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? '';
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('ai-chef: missing SUPABASE_URL / SUPABASE_ANON_KEY');
    return jsonResponse(req, 500, errorBody('provider_error', 'Server is not configured.'));
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  try {
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData?.user) {
      return jsonResponse(req, 401, errorBody('unauthorized', 'Your session has expired. Sign in again.'));
    }
  } catch (error) {
    console.error('ai-chef: auth check failed', error instanceof Error ? error.message : error);
    return jsonResponse(req, 401, errorBody('unauthorized', 'Your session could not be verified.'));
  }

  /* ----------------------------- 2. Validate body --------------------------- */
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse(req, 400, errorBody('invalid_input', 'Request body must be valid JSON.'));
  }
  const validation = validateRequest(body);
  if (!validation.ok) {
    return jsonResponse(req, validation.status, errorBody(validation.code, validation.message));
  }
  const input = validation.value;

  /* ------------------------- 3. Provider configuration ---------------------- */
  const geminiKey = (Deno.env.get('GEMINI_API_KEY') ?? '').trim();
  if (!geminiKey) {
    return jsonResponse(req, 503, errorBody('not_configured', 'AI generation is not configured on the server yet.'));
  }
  const model = (Deno.env.get('GEMINI_MODEL') ?? '').trim() || DEFAULT_GEMINI_MODEL;

  /* ---------------------------- 4. Reserve quota ---------------------------- */
  let quota: QuotaResult | null = null;
  try {
    const { data, error } = await userClient.rpc('consume_ai_quota', { p_mode: input.mode });
    if (error) {
      const message = error.message ?? '';
      if (message.toLowerCase().includes('unauthorized')) {
        return jsonResponse(req, 401, errorBody('unauthorized', 'Sign in to use the AI Chef.'));
      }
      console.error('ai-chef: consume_ai_quota failed', message);
      return jsonResponse(req, 500, errorBody('provider_error', 'Could not verify your AI Chef quota. Try again shortly.'));
    }
    quota = readQuota(data);
  } catch (error) {
    console.error('ai-chef: consume_ai_quota threw', error instanceof Error ? error.message : error);
  }
  if (!quota) {
    return jsonResponse(req, 500, errorBody('provider_error', 'Could not verify your AI Chef quota. Try again shortly.'));
  }

  const usage = { used: quota.used, limit: quota.limit, plan: quota.plan };
  if (!quota.allowed || !quota.reservation_id) {
    return jsonResponse(req, 429, errorBody('quota_exceeded', 'Daily AI Chef limit reached. Try again later or explore Premium.', usage));
  }
  const reservationId = quota.reservation_id;

  /* ------------------------------ 5. Finalise ------------------------------- */
  const finalize = async (params: {
    status: 'success' | 'error' | 'rate_limited';
    latencyMs: number;
    promptTokens?: number | null;
    completionTokens?: number | null;
    totalTokens?: number | null;
    errorCode?: string | null;
  }): Promise<void> => {
    try {
      const { error } = await userClient.rpc('finalize_ai_usage', {
        p_id: reservationId,
        p_status: params.status,
        p_model: model,
        p_prompt_tokens: params.promptTokens ?? null,
        p_completion_tokens: params.completionTokens ?? null,
        p_total_tokens: params.totalTokens ?? null,
        p_latency_ms: Math.max(0, Math.round(params.latencyMs)),
        p_locale: input.locale,
        p_error_code: params.errorCode ?? null,
      });
      if (error) console.error('ai-chef: finalize_ai_usage failed', error.message);
    } catch (error) {
      console.error('ai-chef: finalize_ai_usage threw', error instanceof Error ? error.message : error);
    }
  };

  /* ------------------------------ 6. Call Gemini ---------------------------- */
  const startedAt = Date.now();
  const outcome = await callGemini(geminiKey, model, buildGeminiRequest(input));
  const latencyMs = Date.now() - startedAt;

  if (!outcome.ok) {
    console.error(`ai-chef: gemini failure (${outcome.code})`, outcome.detail.slice(0, 500));
    await finalize({
      status: outcome.code === 'rate_limited' ? 'rate_limited' : 'error',
      latencyMs,
      errorCode: outcome.code === 'rate_limited' ? 'provider_rate_limited' : 'provider_error',
    });
    return jsonResponse(
      req,
      outcome.httpStatus,
      errorBody(
        outcome.code,
        outcome.code === 'rate_limited'
          ? 'The AI provider is busy right now. Please try again in a moment.'
          : 'The AI Chef could not finish this request. Please try again.',
        usage,
      ),
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(outcome.text);
  } catch {
    console.error('ai-chef: model output was not valid JSON');
    await finalize({
      status: 'error',
      latencyMs,
      promptTokens: outcome.promptTokens,
      completionTokens: outcome.completionTokens,
      totalTokens: outcome.totalTokens,
      errorCode: 'invalid_model_output',
    });
    return jsonResponse(req, 502, errorBody('provider_error', 'The AI Chef returned an unexpected answer. Please try again.', usage));
  }

  if (input.mode === 'suggest') {
    const suggestion = sanitizeSuggestion(parsed, input.locale);
    if (!suggestion) {
      await finalize({
        status: 'error',
        latencyMs,
        promptTokens: outcome.promptTokens,
        completionTokens: outcome.completionTokens,
        totalTokens: outcome.totalTokens,
        errorCode: 'invalid_model_output',
      });
      return jsonResponse(req, 502, errorBody('provider_error', 'The AI Chef returned an incomplete answer. Please try again.', usage));
    }
    await finalize({
      status: 'success',
      latencyMs,
      promptTokens: outcome.promptTokens,
      completionTokens: outcome.completionTokens,
      totalTokens: outcome.totalTokens,
      errorCode: null,
    });
    return jsonResponse(req, 200, { suggestion, usage });
  }

  const ingredients = sanitizeRecognized(parsed);
  await finalize({
    status: 'success',
    latencyMs,
    promptTokens: outcome.promptTokens,
    completionTokens: outcome.completionTokens,
    totalTokens: outcome.totalTokens,
    errorCode: null,
  });
  return jsonResponse(req, 200, { ingredients, usage });
});

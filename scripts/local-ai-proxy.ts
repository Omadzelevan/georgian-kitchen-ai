/**
 * Local AI Chef bridge for Vite (dev server + preview server).
 *
 * In Supabase mode the browser calls the deployed `ai-chef` Edge Function.
 * When the app runs in local Demo Mode there is no Supabase project, so this
 * middleware exposes the SAME contract at `POST /api/ai-chef` and calls Gemini
 * from Node. It reuses the shared validation / prompt / sanitising core from
 * `supabase/functions/_shared/ai-core.ts`.
 *
 * Security:
 *   * GEMINI_API_KEY is read from `.env.local` (or the process environment) by
 *     the Vite config process only. It is never injected into import.meta.env
 *     and never sent to the browser. Do NOT prefix it with VITE_.
 *   * GET /api/ai-chef only reports whether the service is configured.
 *   * Demo Mode has no real auth, so quota is tracked in-memory per demo user
 *     id supplied by the client (`x-gk-demo-user`) and mirrored in the browser's
 *     demo usage log. This is suitable for local development only — production
 *     deployments must use the Supabase Edge Function which enforces quota in
 *     PostgreSQL against a verified JWT.
 *
 * This middleware is only active while `npm run dev` or `npm run preview` is
 * running. A static build served without Vite does not include it.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin, type ResolvedConfig } from 'vite';
import {
  AI_FREE_DAILY_LIMIT,
  AI_PREMIUM_DAILY_LIMIT,
  AI_QUOTA_WINDOW_MS,
  DEFAULT_GEMINI_MODEL,
  buildGeminiRequest,
  callGemini,
  sanitizeRecognized,
  sanitizeSuggestion,
  validateRequest,
} from '../supabase/functions/_shared/ai-core';

type Next = (err?: unknown) => void;
type Middleware = (req: IncomingMessage, res: ServerResponse, next: Next) => void;
type Plan = 'free' | 'premium';

const MAX_BODY_BYTES = 8_000_000; // 4 MB image → ~5.4 MB base64 + JSON envelope

class BodyTooLargeError extends Error {}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  if (res.writableEnded) return;
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function errorBody(code: string, message: string, usage?: { used: number; limit: number; plan: Plan }) {
  return usage ? { error: { code, message }, usage } : { error: { code, message } };
}

function readHeader(req: IncomingMessage, name: string): string {
  const raw = req.headers[name];
  if (Array.isArray(raw)) return (raw[0] ?? '').trim();
  return typeof raw === 'string' ? raw.trim() : '';
}

function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;
    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      total += buffer.length;
      if (total > maxBytes) {
        settled = true;
        reject(new BodyTooLargeError('Request body too large'));
        req.resume();
        return;
      }
      chunks.push(buffer);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        reject(new SyntaxError('Empty body'));
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new SyntaxError('Invalid JSON'));
      }
    });
    req.on('error', (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    });
  });
}

/* ------------------------------ demo quota -------------------------------- */

interface LocalQuota {
  allowed: boolean;
  used: number;
  limit: number;
  plan: Plan;
}

const reservations = new Map<string, number[]>();

function reserveQuota(userKey: string, requestedPlan: string, now: number): LocalQuota {
  const plan: Plan = requestedPlan === 'premium' ? 'premium' : 'free';
  const limit = plan === 'premium' ? AI_PREMIUM_DAILY_LIMIT : AI_FREE_DAILY_LIMIT;
  const cutoff = now - AI_QUOTA_WINDOW_MS;
  const recent = (reservations.get(userKey) ?? []).filter((timestamp) => timestamp > cutoff);

  if (recent.length >= limit) {
    reservations.set(userKey, recent);
    return { allowed: false, used: recent.length, limit, plan };
  }

  recent.push(now);
  reservations.set(userKey, recent);

  // Keep the in-memory map bounded on long-running dev servers.
  if (reservations.size > 500) {
    for (const [key, timestamps] of reservations) {
      const live = timestamps.filter((timestamp) => timestamp > cutoff);
      if (live.length === 0) reservations.delete(key);
      else reservations.set(key, live);
    }
  }

  return { allowed: true, used: recent.length, limit, plan };
}

/* ------------------------------- middleware ------------------------------- */

function createHandler(config: ResolvedConfig): Middleware {
  const env = loadEnv(config.mode, config.root, '');

  const geminiKey = (): string => (env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
  const geminiModel = (): string =>
    (env.GEMINI_MODEL || process.env.GEMINI_MODEL || '').trim() || DEFAULT_GEMINI_MODEL;

  return (req, res) => {
    void (async () => {
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.setHeader('Allow', 'GET, POST, OPTIONS');
        res.end();
        return;
      }

      if (req.method === 'GET') {
        sendJson(res, 200, {
          service: 'georgian-kitchen-ai-chef',
          mode: 'local',
          configured: Boolean(geminiKey()),
        });
        return;
      }

      if (req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST, OPTIONS');
        sendJson(res, 405, errorBody('method_not_allowed', 'Use POST.'));
        return;
      }

      // 1. Demo identity (the browser supplies its local demo user id/plan).
      const userId = readHeader(req, 'x-gk-demo-user');
      if (!/^[A-Za-z0-9._:-]{1,128}$/.test(userId)) {
        sendJson(res, 401, errorBody('unauthorized', 'Sign in to use the AI Chef.'));
        return;
      }
      const planHeader = readHeader(req, 'x-gk-demo-plan');

      // 2. Parse + validate body.
      let body: unknown;
      try {
        body = await readJsonBody(req, MAX_BODY_BYTES);
      } catch (error) {
        if (error instanceof BodyTooLargeError) {
          sendJson(res, 413, errorBody('payload_too_large', 'The request is too large. Use a photo under 4 MB.'));
        } else {
          sendJson(res, 400, errorBody('invalid_input', 'Request body must be valid JSON.'));
        }
        return;
      }

      const validation = validateRequest(body);
      if (!validation.ok) {
        sendJson(res, validation.status, errorBody(validation.code, validation.message));
        return;
      }
      const input = validation.value;

      // 3. Provider configuration.
      const apiKey = geminiKey();
      if (!apiKey) {
        sendJson(res, 503, errorBody('not_configured', 'AI generation is not configured on this server yet.'));
        return;
      }
      const model = geminiModel();
      const meta = (totalTokens: number | null = null) => ({ model, totalTokens });

      // 4. Reserve demo quota (mirrors consume_ai_quota: failed provider calls count).
      const quota = reserveQuota(userId, planHeader, Date.now());
      const usage = { used: quota.used, limit: quota.limit, plan: quota.plan };
      if (!quota.allowed) {
        sendJson(
          res,
          429,
          errorBody('quota_exceeded', 'Daily AI Chef limit reached. Try again later or explore Premium.', usage),
        );
        return;
      }

      // 5. Call Gemini.
      const outcome = await callGemini(apiKey, model, buildGeminiRequest(input));
      if (!outcome.ok) {
        console.warn(`[local-ai] gemini failure (${outcome.code}): ${outcome.detail.slice(0, 300)}`);
        sendJson(res, outcome.httpStatus, {
          ...errorBody(
            outcome.code,
            outcome.code === 'rate_limited'
              ? 'The AI provider is busy right now. Please try again in a moment.'
              : 'The AI Chef could not finish this request. Please try again.',
            usage,
          ),
          meta: meta(),
        });
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(outcome.text);
      } catch {
        sendJson(res, 502, {
          ...errorBody('provider_error', 'The AI Chef returned an unexpected answer. Please try again.', usage),
          meta: meta(outcome.totalTokens),
        });
        return;
      }

      if (input.mode === 'suggest') {
        const suggestion = sanitizeSuggestion(parsed, input.locale);
        if (!suggestion) {
          sendJson(res, 502, {
            ...errorBody('provider_error', 'The AI Chef returned an incomplete answer. Please try again.', usage),
            meta: meta(outcome.totalTokens),
          });
          return;
        }
        sendJson(res, 200, { suggestion, usage, meta: meta(outcome.totalTokens) });
        return;
      }

      const ingredients = sanitizeRecognized(parsed);
      sendJson(res, 200, { ingredients, usage, meta: meta(outcome.totalTokens) });
    })().catch((error) => {
      console.error('[local-ai] unexpected error:', error instanceof Error ? error.message : error);
      if (!res.headersSent) {
        sendJson(res, 500, errorBody('provider_error', 'The local AI bridge hit an unexpected error.'));
      } else if (!res.writableEnded) {
        res.end();
      }
    });
  };
}

/** Vite plugin: mounts the local AI bridge on both `vite` and `vite preview`. */
export function localAiProxy(): Plugin {
  return {
    name: 'georgian-kitchen-local-ai-proxy',
    configureServer(server) {
      server.middlewares.use('/api/ai-chef', createHandler(server.config));
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/ai-chef', createHandler(server.config));
    },
  };
}

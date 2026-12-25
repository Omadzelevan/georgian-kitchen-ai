import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError } from './errors';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

const SUPABASE_URL_PATTERN =
  /^https?:\/\/([a-z0-9-]+\.)+supabase\.(co|in)$|^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

/**
 * True when both public Supabase settings are present and look valid.
 * Only the anon (publishable) key is ever read here — secrets live server-side.
 */
export const isSupabaseConfigured: boolean =
  SUPABASE_URL_PATTERN.test(rawUrl) && rawAnonKey.length >= 20 && !rawAnonKey.toLowerCase().includes('your-');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;

/** Supabase client or a clear error when the app runs in local demo mode. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new AppError('demoOnly');
  return supabase;
}

/** Runtime mode label used in banners and accessible descriptions. */
export const dataMode: 'supabase' | 'demo' = isSupabaseConfigured ? 'supabase' : 'demo';

/** Public site URL used for canonical links. */
export const siteUrl: string = (import.meta.env.VITE_SITE_URL ?? 'https://georgiankitchen.ai').replace(/\/+$/, '');

/** Build the public URL for a file stored in the recipe-media bucket. */
export function storagePublicUrl(path: string): string {
  if (!supabase) return path;
  return supabase.storage.from('recipe-media').getPublicUrl(path).data.publicUrl;
}

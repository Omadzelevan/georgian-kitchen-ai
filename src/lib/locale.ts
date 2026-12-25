import type { Localized } from '@/types';

/** Locales supported by the platform. Georgian is the default. */
export const LOCALES = ['ka', 'en'] as const;

export const DEFAULT_LOCALE = 'ka' as const;

export const LOCALE_STORAGE_KEY = 'gk.lang';

export function isLocale(value: unknown): value is 'ka' | 'en' {
  return value === 'ka' || value === 'en';
}

/** Endonym labels for the language switcher. */
export const LOCALE_LABELS: Record<'ka' | 'en', string> = {
  ka: 'ქართული',
  en: 'English',
};

/** Short labels used on compact toggles. */
export const LOCALE_SHORT: Record<'ka' | 'en', string> = {
  ka: 'ქა',
  en: 'EN',
};

/** Pick the value for a locale from a localized pair. */
export function pickLocalized(value: Localized | undefined | null, locale: 'ka' | 'en'): string {
  if (!value) return '';
  const primary = value[locale];
  if (primary && primary.trim().length > 0) return primary;
  return locale === 'ka' ? value.en : value.ka;
}

/** Locale-aware Intl.NumberFormat instance cache. */
const numberFormats = new Map<string, Intl.NumberFormat>();

export function formatNumber(
  value: number,
  locale: 'ka' | 'en',
  options: Intl.NumberFormatOptions = {},
): string {
  const key = `${locale}:${JSON.stringify(options)}`;
  let formatter = numberFormats.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale === 'ka' ? 'ka-GE' : 'en-US', options);
    numberFormats.set(key, formatter);
  }
  return formatter.format(value);
}

export function formatDate(iso: string, locale: 'ka' | 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatShortDate(iso: string, locale: 'ka' | 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** "1 h 25 min" / "1 სთ 25 წთ" from a number of minutes. */
export function formatDuration(minutes: number, locale: 'ka' | 'en'): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (locale === 'ka') {
    if (hours > 0 && mins > 0) return `${hours} სთ ${mins} წთ`;
    if (hours > 0) return `${hours} სთ`;
    return `${mins} წთ`;
  }
  if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
}

/** mm:ss (or h:mm:ss) countdown display. */
export function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

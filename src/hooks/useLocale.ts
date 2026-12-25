import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { changeLocale } from '@/i18n';
import {
  DEFAULT_LOCALE,
  formatDate,
  formatDuration,
  formatNumber,
  formatShortDate,
  isLocale,
  pickLocalized,
} from '@/lib/locale';
import type { Locale, Localized } from '@/types';

/**
 * Locale helper used across the app: exposes the active locale, a localizer `L`
 * for bilingual fields, number/date formatters and a language switcher.
 */
export function useLocale() {
  const { t, i18n } = useTranslation();
  const candidate = i18n.resolvedLanguage ?? i18n.language;
  const locale: Locale = isLocale(candidate) ? candidate : DEFAULT_LOCALE;

  const L = useCallback((value: Localized | undefined | null) => pickLocalized(value, locale), [locale]);
  const duration = useCallback((minutes: number) => formatDuration(minutes, locale), [locale]);
  const number = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) => formatNumber(value, locale, options),
    [locale],
  );
  const date = useCallback((iso: string) => formatDate(iso, locale), [locale]);
  const shortDate = useCallback((iso: string) => formatShortDate(iso, locale), [locale]);
  const setLanguage = useCallback((next: Locale) => {
    void changeLocale(next);
  }, []);

  return { locale, t, i18n, L, duration, number, date, shortDate, setLanguage };
}

import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_LABELS,
  LOCALE_SHORT,
  LOCALE_STORAGE_KEY,
  formatClock,
  formatDate,
  formatDuration,
  formatNumber,
  formatShortDate,
  isLocale,
  pickLocalized,
} from './locale';

describe('locale constants', () => {
  it('supports Georgian and English with Georgian as the default', () => {
    expect(LOCALES).toEqual(['ka', 'en']);
    expect(DEFAULT_LOCALE).toBe('ka');
    expect(LOCALE_STORAGE_KEY).toBe('gk.lang');
    expect(LOCALE_LABELS.ka).toBe('ქართული');
    expect(LOCALE_SHORT.en).toBe('EN');
  });
});

describe('isLocale', () => {
  it('accepts supported locales and rejects everything else', () => {
    expect(isLocale('ka')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale('')).toBe(false);
    expect(isLocale(null)).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('pickLocalized', () => {
  const value = { ka: 'ხინკალი', en: 'Khinkali' };

  it('picks the requested locale', () => {
    expect(pickLocalized(value, 'ka')).toBe('ხინკალი');
    expect(pickLocalized(value, 'en')).toBe('Khinkali');
  });

  it('falls back to the other locale when the primary is blank', () => {
    expect(pickLocalized({ ka: '   ', en: 'Khinkali' }, 'ka')).toBe('Khinkali');
    expect(pickLocalized({ ka: 'ხინკალი', en: '' }, 'en')).toBe('ხინკალი');
  });

  it('returns an empty string for missing values', () => {
    expect(pickLocalized(null, 'ka')).toBe('');
    expect(pickLocalized(undefined, 'en')).toBe('');
  });
});

describe('formatNumber', () => {
  it('formats numbers using the locale and caches formatters', () => {
    expect(formatNumber(1234.56, 'en', { maximumFractionDigits: 1 })).toBe('1,234.6');
    expect(formatNumber(1234.56, 'en', { maximumFractionDigits: 1 })).toBe('1,234.6');
    expect(formatNumber(1234, 'en')).toBe('1,234');
  });
});

describe('formatDate and formatShortDate', () => {
  it('returns an empty string for invalid dates', () => {
    expect(formatDate('not-a-date', 'en')).toBe('');
    expect(formatShortDate('not-a-date', 'ka')).toBe('');
  });

  it('formats valid dates in both locales', () => {
    const iso = new Date(2026, 11, 26, 12, 0, 0).toISOString();
    expect(formatDate(iso, 'en')).toContain('2026');
    expect(formatDate(iso, 'ka')).toContain('2026');
    expect(formatShortDate(iso, 'en').length).toBeGreaterThan(3);
    expect(formatShortDate(iso, 'ka').length).toBeGreaterThan(3);
  });
});

describe('formatDuration', () => {
  it('formats hours and minutes in English', () => {
    expect(formatDuration(0, 'en')).toBe('0 min');
    expect(formatDuration(25, 'en')).toBe('25 min');
    expect(formatDuration(60, 'en')).toBe('1 h');
    expect(formatDuration(85, 'en')).toBe('1 h 25 min');
    expect(formatDuration(-5, 'en')).toBe('0 min');
    expect(formatDuration(84.6, 'en')).toBe('1 h 25 min');
    expect(formatDuration(Number.NaN, 'en')).toBe('0 min');
  });

  it('formats hours and minutes in Georgian', () => {
    expect(formatDuration(0, 'ka')).toBe('0 წთ');
    expect(formatDuration(45, 'ka')).toBe('45 წთ');
    expect(formatDuration(120, 'ka')).toBe('2 სთ');
    expect(formatDuration(125, 'ka')).toBe('2 სთ 5 წთ');
  });
});

describe('formatClock', () => {
  it('formats mm:ss and h:mm:ss, clamping invalid input', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(59.9)).toBe('00:59');
    expect(formatClock(3600)).toBe('1:00:00');
    expect(formatClock(3661)).toBe('1:01:01');
    expect(formatClock(-10)).toBe('00:00');
    expect(formatClock(Number.NaN)).toBe('00:00');
  });
});

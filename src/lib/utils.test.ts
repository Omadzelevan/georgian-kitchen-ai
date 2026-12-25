import { describe, expect, it } from 'vitest';
import { clamp, cn, currentSeason, hashIndex, slugify, splitDataUrl } from './utils';

describe('cn', () => {
  it('merges conditional classes and resolves Tailwind conflicts', () => {
    const hidden: boolean = false;
    expect(cn('px-2 py-1', hidden && 'hidden', undefined, 'px-4')).toBe('py-1 px-4');
  });
});

describe('clamp', () => {
  it('clamps values to the inclusive range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe('slugify', () => {
  it('lowercases, removes diacritics and collapses separators', () => {
    expect(slugify('  Crème Fraîche & Honey!! ')).toBe('creme-fraiche-honey');
    expect(slugify('Khinkali -- 2026')).toBe('khinkali-2026');
    expect(slugify('   ')).toBe('');
    expect(slugify('ქართული')).toBe('');
  });
});

describe('splitDataUrl', () => {
  it('extracts the mime type and base64 payload', () => {
    expect(splitDataUrl('data:image/png;base64,AAAA')).toEqual({ mimeType: 'image/png', base64: 'AAAA' });
  });

  it('returns null for non-data or non-base64 strings', () => {
    expect(splitDataUrl('https://example.com/a.png')).toBeNull();
    expect(splitDataUrl('data:text/plain,hello')).toBeNull();
    expect(splitDataUrl('')).toBeNull();
  });
});

describe('currentSeason', () => {
  it.each([
    [0, 'winter'],
    [1, 'winter'],
    [2, 'spring'],
    [3, 'spring'],
    [4, 'spring'],
    [5, 'summer'],
    [6, 'summer'],
    [7, 'summer'],
    [8, 'autumn'],
    [9, 'autumn'],
    [10, 'autumn'],
    [11, 'winter'],
  ] as const)('month index %i maps to %s', (month, season) => {
    expect(currentSeason(new Date(2026, month, 15))).toBe(season);
  });
});

describe('hashIndex', () => {
  it('is deterministic and stays within [0, max)', () => {
    expect(hashIndex('khinkali', 10)).toBe(hashIndex('khinkali', 10));
    for (const input of ['', 'a', 'khinkali', 'long string with spaces']) {
      const index = hashIndex(input, 7);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(7);
    }
  });

  it('never divides by zero when max is zero or negative', () => {
    expect(hashIndex('abc', 0)).toBe(0);
    expect(hashIndex('abc', -5)).toBe(0);
  });
});

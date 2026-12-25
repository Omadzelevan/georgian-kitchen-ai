import { describe, expect, it, vi } from 'vitest';
import { AppError, classifyMessage, describeError, errorKey, toAppError } from './errors';

describe('AppError', () => {
  it('stores code, defaults message to code and names itself', () => {
    const error = new AppError('notFound');
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('AppError');
    expect(error.code).toBe('notFound');
    expect(error.message).toBe('notFound');
  });

  it('keeps a custom message', () => {
    expect(new AppError('validation', 'Invalid input').message).toBe('Invalid input');
  });
});

describe('classifyMessage', () => {
  it.each([
    ['Invalid login credentials', 'invalidCredentials'],
    ['User already registered', 'emailInUse'],
    ['Password should be at least 8 characters', 'weakPassword'],
    ['Email not confirmed', 'emailNotConfirmed'],
    ['Too many requests', 'rateLimited'],
    ['429 Too Many Requests', 'rateLimited'],
    ['Failed to fetch', 'network'],
    ['new row violates row-level security policy', 'forbidden'],
    ['JWT expired', 'unauthorized'],
    ['duplicate key value violates unique constraint (23505)', 'slugTaken'],
    ['quota exceeded', 'quotaExceeded'],
    ['Something completely unexpected', 'generic'],
    ['', 'generic'],
  ])('maps %j to %s', (message, code) => {
    expect(classifyMessage(message)).toBe(code);
  });

  it('classifies by numeric HTTP status markers too', () => {
    expect(classifyMessage('HTTP 403')).toBe('forbidden');
    expect(classifyMessage('HTTP 401')).toBe('unauthorized');
  });
});

describe('toAppError', () => {
  it('returns an existing AppError unchanged', () => {
    const original = new AppError('forbidden', 'no access');
    expect(toAppError(original)).toBe(original);
  });

  it('wraps native errors, strings and unknown values', () => {
    const native = toAppError(new Error('Too many requests'));
    expect(native).toBeInstanceOf(AppError);
    expect(native.code).toBe('rateLimited');
    expect(native.message).toBe('Too many requests');

    const text = toAppError('Failed to fetch');
    expect(text.code).toBe('network');

    const unknown = toAppError({ weird: true });
    expect(unknown.code).toBe('generic');
    expect(unknown.message).toBe('generic');
  });
});

describe('errorKey and describeError', () => {
  it('maps every code to a translation key', () => {
    expect(errorKey('notFound')).toBe('errors.notFound');
    expect(errorKey('quotaExceeded')).toBe('ai.quotaExceededBody');
    expect(errorKey('aiNotConfigured')).toBe('ai.errorNotConfigured');
  });

  it('translates unknown errors using the supplied translate function', () => {
    const t = vi.fn((key: string) => `translated:${key}`);
    expect(describeError(t, new Error('Failed to fetch'))).toBe('translated:errors.network');
    expect(t).toHaveBeenCalledWith('errors.network');
  });
});

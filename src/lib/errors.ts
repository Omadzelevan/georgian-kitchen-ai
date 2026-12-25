/** Application-level error with a stable code the UI can translate. */
export type AppErrorCode =
  | 'generic'
  | 'network'
  | 'notFound'
  | 'forbidden'
  | 'unauthorized'
  | 'validation'
  | 'invalidCredentials'
  | 'emailInUse'
  | 'weakPassword'
  | 'emailNotConfirmed'
  | 'rateLimited'
  | 'demoOnly'
  | 'imageInvalid'
  | 'recipeNotFound'
  | 'slugTaken'
  | 'publishInvalid'
  | 'quotaExceeded'
  | 'aiNotConfigured'
  | 'aiError'
  | 'aiInvalidInput';

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'AppError';
    this.code = code;
  }
}

/** i18n key for an error code. */
const ERROR_KEYS: Record<AppErrorCode, string> = {
  generic: 'errors.generic',
  network: 'errors.network',
  notFound: 'errors.notFound',
  forbidden: 'errors.forbidden',
  unauthorized: 'errors.unauthorized',
  validation: 'errors.validation',
  invalidCredentials: 'errors.invalidCredentials',
  emailInUse: 'errors.emailInUse',
  weakPassword: 'errors.weakPassword',
  emailNotConfirmed: 'errors.emailNotConfirmed',
  rateLimited: 'errors.rateLimited',
  demoOnly: 'errors.demoOnly',
  imageInvalid: 'errors.imageInvalid',
  recipeNotFound: 'errors.recipeNotFound',
  slugTaken: 'errors.slugTaken',
  publishInvalid: 'errors.publishInvalid',
  quotaExceeded: 'ai.quotaExceededBody',
  aiNotConfigured: 'ai.errorNotConfigured',
  aiError: 'ai.errorGeneric',
  aiInvalidInput: 'ai.errorInvalid',
};

export function errorKey(code: AppErrorCode): string {
  return ERROR_KEYS[code];
}

/** Convert any thrown value into an AppError. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return new AppError(classifyMessage(message), message || undefined);
}

/** Map raw messages (Supabase, fetch, functions) onto stable codes. */
export function classifyMessage(message: string): AppErrorCode {
  const text = message.toLowerCase();
  if (!text) return 'generic';
  if (text.includes('invalid login credentials') || text.includes('invalid_credentials')) return 'invalidCredentials';
  if (text.includes('already registered') || text.includes('user_already_exists') || text.includes('already been registered')) return 'emailInUse';
  if (text.includes('password should be at least') || text.includes('weak_password')) return 'weakPassword';
  if (text.includes('email not confirmed')) return 'emailNotConfirmed';
  if (text.includes('rate limit') || text.includes('too many requests') || text.includes('429')) return 'rateLimited';
  if (text.includes('failed to fetch') || text.includes('networkerror') || text.includes('network request failed')) return 'network';
  if (text.includes('row-level security') || text.includes('permission denied') || text.includes('forbidden') || text.includes('403')) {
    return 'forbidden';
  }
  if (text.includes('jwt') || text.includes('not authenticated') || text.includes('401')) return 'unauthorized';
  if (text.includes('duplicate key') || text.includes('23505')) return 'slugTaken';
  if (text.includes('quota')) return 'quotaExceeded';
  return 'generic';
}

export interface TranslateFn {
  (key: string, options?: Record<string, unknown>): string;
}

/** Translate any unknown error into a human, localized message. */
export function describeError(t: TranslateFn, error: unknown): string {
  const appError = toAppError(error);
  return t(errorKey(appError.code));
}

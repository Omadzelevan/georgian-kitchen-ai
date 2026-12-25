import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, LogIn, ShieldCheck, UserRound } from 'lucide-react';
import { loginSchema, type LoginValues } from '@/lib/schemas';
import { requestPasswordReset } from '@/lib/api/auth';
import { DEMO_USERS } from '@/lib/demoStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { describeError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { FoodArtwork } from '@/components/FoodArtwork';
import { Container } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Form';

function safeRedirect(value: unknown): string {
  if (typeof value !== 'string') return '/my-kitchen';
  if (!value.startsWith('/') || value.startsWith('//')) return '/my-kitchen';
  if (value.startsWith('/login') || value.startsWith('/register')) return '/my-kitchen';
  return value;
}

export default function LoginPage() {
  const { t } = useLocale();
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = safeRedirect((location.state as { from?: string } | null)?.from);

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [demoBusy, setDemoBusy] = useState<'admin' | 'guest' | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  useSeo({ title: t('auth.loginTitle'), description: t('auth.loginSubtitle'), noindex: true });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const errorText = (message?: string) => (message ? (message.includes('.') ? t(message) : t(`validation.${message}`)) : undefined);

  const completeLogin = (displayName: string) => {
    toast.success(t('auth.loginSuccess', { name: displayName }));
    navigate(redirectTo, { replace: true });
  };

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      const user = await signIn(values.email.trim(), values.password);
      completeLogin(user.displayName);
    } catch (err) {
      setFormError(describeError(t, err));
    }
  };

  const signInDemoAccount = async (which: 'admin' | 'guest') => {
    const account = which === 'admin' ? DEMO_USERS.admin : DEMO_USERS.guest;
    setFormError(null);
    setDemoBusy(which);
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
    try {
      const user = await signIn(account.email, account.password);
      completeLogin(user.displayName);
    } catch (err) {
      setFormError(describeError(t, err));
    } finally {
      setDemoBusy(null);
    }
  };

  const submitReset = async () => {
    setResetError(null);
    setResetMessage(null);
    if (!resetEmail.trim()) {
      setResetError(t('validation.required'));
      return;
    }
    setResetBusy(true);
    try {
      await requestPasswordReset(resetEmail);
      setResetMessage(t('auth.forgotSent'));
    } catch (err) {
      setResetError(describeError(t, err));
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div className="bg-ivory">
      <Container className="py-10 sm:py-14">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-sm border border-line bg-paper shadow-card lg:grid-cols-12">
          {/* Editorial panel */}
          <aside className="relative hidden bg-ink px-10 py-12 text-ivory-100 lg:col-span-5 lg:flex lg:flex-col">
            <div className="pointer-events-none absolute inset-0 opacity-90">
              <FoodArtwork variant="hero" title={t('auth.sideTitle')} />
            </div>
            <div className="relative flex h-full flex-col justify-between">
              <div>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-[#E3B98F]">{t('auth.loginKicker')}</p>
                <h2 className="mt-5 max-w-xs font-display text-[36px] font-semibold leading-[1.08] text-ivory-50">{t('auth.sideTitle')}</h2>
                <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-ivory-300">{t('auth.sideBody')}</p>
              </div>
              <div className="relative mt-10 rounded-sm border border-ivory-50/15 bg-ink/80 px-4 py-3 backdrop-blur-sm">
                <p className="flex items-center gap-2 text-[12.5px] leading-relaxed text-ivory-300">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#E3B98F]" aria-hidden="true" />
                  {t('auth.terms')}
                </p>
              </div>
            </div>
          </aside>

          {/* Form panel */}
          <main className="px-6 py-9 sm:px-10 sm:py-12 lg:col-span-7 lg:px-12">
            <p className="kicker lg:hidden">{t('auth.loginKicker')}</p>
            <h1 className="mt-2 text-[34px] leading-[1.08] sm:text-[42px] lg:mt-0">{t('auth.loginTitle')}</h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-muted">{t('auth.loginSubtitle')}</p>

            <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="mt-8 space-y-5" noValidate>
              {formError ? (
                <p role="alert" className="rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3 text-[13.5px] font-medium text-burgundy-deep">
                  {formError}
                </p>
              ) : null}

              <Field label={t('auth.email')} htmlFor="login-email" error={errorText(errors.email?.message)} required>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('auth.emailPlaceholder')}
                  invalid={Boolean(errors.email)}
                  {...register('email')}
                />
              </Field>

              <Field label={t('auth.password')} htmlFor="login-password" error={errorText(errors.password?.message)} required>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t('auth.passwordPlaceholder')}
                    invalid={Boolean(errors.password)}
                    className="pr-11"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-ivory-200 hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResetOpen((open) => !open);
                    setResetError(null);
                    setResetMessage(null);
                  }}
                  className="text-[13px] font-medium text-burgundy underline-offset-4 hover:underline"
                  aria-expanded={resetOpen}
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>

              {resetOpen ? (
                <div className="rounded-sm border border-line bg-ivory-100 px-4 py-4">
                  {!isSupabaseConfigured ? (
                    <p className="text-[13px] leading-relaxed text-ink-muted">{t('auth.resetNeedsSupabase')}</p>
                  ) : (
                    <>
                      <label htmlFor="reset-email" className="field-label">
                        {t('auth.email')}
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Input
                          id="reset-email"
                          type="email"
                          value={resetEmail}
                          onChange={(event) => {
                            setResetEmail(event.target.value);
                            if (resetError) setResetError(null);
                          }}
                          placeholder={t('auth.emailPlaceholder')}
                          invalid={Boolean(resetError)}
                          autoComplete="email"
                        />
                        <Button variant="secondary" onClick={() => void submitReset()} loading={resetBusy} className="shrink-0">
                          <KeyRound className="h-4 w-4" aria-hidden="true" />
                          {t('profile.sendReset')}
                        </Button>
                      </div>
                      {resetError ? (
                        <p role="alert" className="mt-2 text-[13px] font-medium text-burgundy">
                          {resetError}
                        </p>
                      ) : null}
                      {resetMessage ? (
                        <p role="status" className="mt-2 text-[13px] font-medium text-olive-dark">
                          {resetMessage}
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}

              <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
                {!isSubmitting ? <LogIn className="h-4 w-4" aria-hidden="true" /> : null}
                {isSubmitting ? t('auth.submittingLogin') : t('auth.submitLogin')}
              </Button>
            </form>

            <p className="mt-6 text-center text-[14px] text-ink-muted sm:text-left">
              {t('auth.noAccount')}{' '}
              <Link to="/register" state={{ from: redirectTo }} className="font-medium text-burgundy underline-offset-4 hover:underline">
                {t('auth.goRegister')}
                <ArrowRight className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </p>

            {!isSupabaseConfigured ? (
              <section className="mt-8 rounded-sm border border-dashed border-line-strong bg-ivory-100 px-4 py-5 sm:px-5" aria-labelledby="demo-accounts-title">
                <h2 id="demo-accounts-title" className="flex items-center gap-2 font-sans text-[12px] font-semibold uppercase tracking-editorial text-ink">
                  <ShieldCheck className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  {t('auth.demoTitle')}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{t('auth.demoBody')}</p>
                <p className="mt-2 text-[13px] font-medium text-ink-soft">{t('auth.demoPasswordHint', { password: DEMO_USERS.admin.password })}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col justify-between gap-3 rounded-sm border border-line bg-paper px-4 py-3.5">
                    <div>
                      <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                        <UserRound className="h-4 w-4 text-burgundy" aria-hidden="true" />
                        {t('auth.demoUser')}
                      </p>
                      <p className="mt-1 break-all font-mono text-[12px] text-ink-muted">{DEMO_USERS.guest.email}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => void signInDemoAccount('guest')} loading={demoBusy === 'guest'}>
                      {t('auth.useAccount')}
                    </Button>
                  </div>
                  <div className="flex flex-col justify-between gap-3 rounded-sm border border-line bg-paper px-4 py-3.5">
                    <div>
                      <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                        <ShieldCheck className="h-4 w-4 text-burgundy" aria-hidden="true" />
                        {t('auth.demoAdmin')}
                      </p>
                      <p className="mt-1 break-all font-mono text-[12px] text-ink-muted">{DEMO_USERS.admin.email}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => void signInDemoAccount('admin')} loading={demoBusy === 'admin'}>
                      {t('auth.useAccount')}
                    </Button>
                  </div>
                </div>
              </section>
            ) : null}
          </main>
        </div>
      </Container>
    </div>
  );
}

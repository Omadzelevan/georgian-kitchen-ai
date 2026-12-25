import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, MailCheck, UserPlus } from 'lucide-react';
import type { Locale } from '@/types';
import { registerSchema, type RegisterValues } from '@/lib/schemas';
import { DEMO_USERS } from '@/lib/demoStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { describeError } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { FoodArtwork } from '@/components/FoodArtwork';
import { Container } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Form';

function safeRedirect(value: unknown): string {
  if (typeof value !== 'string') return '/my-kitchen';
  if (!value.startsWith('/') || value.startsWith('//')) return '/my-kitchen';
  if (value.startsWith('/login') || value.startsWith('/register')) return '/my-kitchen';
  return value;
}

export default function RegisterPage() {
  const { t, locale } = useLocale();
  const { signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = safeRedirect((location.state as { from?: string } | null)?.from);

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  useSeo({ title: t('auth.registerTitle'), description: t('auth.registerSubtitle'), noindex: true });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
      preferredLocale: locale,
      acceptNote: false as unknown as true,
    },
  });

  const errorText = (message?: string) => (message ? (message.includes('.') ? t(message) : t(`validation.${message}`)) : undefined);

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    try {
      const result = await signUp({
        displayName: values.displayName.trim(),
        email: values.email.trim(),
        password: values.password,
        preferredLocale: values.preferredLocale as Locale,
      });
      if (result.needsEmailConfirmation || !result.user) {
        setSubmittedEmail(values.email.trim());
        setNeedsEmailConfirmation(true);
        toast.info(t('auth.confirmEmailSent'));
        return;
      }
      toast.success(t('auth.registerSuccess', { name: result.user.displayName }));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(describeError(t, err));
    }
  };

  if (needsEmailConfirmation) {
    return (
      <div className="bg-ivory">
        <Container className="py-16 sm:py-24">
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-sm border border-line bg-paper px-6 py-12 text-center shadow-card sm:px-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-olive/30 bg-olive-tint text-olive-dark">
              <MailCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-[32px] leading-tight">{t('auth.confirmEmailSent')}</h1>
            <p className="mt-3 break-all text-[14px] text-ink-muted">{submittedEmail}</p>
            <Button className="mt-7" onClick={() => navigate('/login', { state: { from: redirectTo } })}>
              {t('auth.goLogin')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </div>
    );
  }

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
                <p className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-[#E3B98F]">{t('auth.registerKicker')}</p>
                <h2 className="mt-5 max-w-xs font-display text-[36px] font-semibold leading-[1.08] text-ivory-50">{t('auth.sideTitle')}</h2>
                <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-ivory-300">{t('auth.sideBody')}</p>
              </div>
              <div className="relative mt-10 rounded-sm border border-ivory-50/15 bg-ink/80 px-4 py-3 backdrop-blur-sm">
                <p className="flex items-center gap-2 text-[12.5px] leading-relaxed text-ivory-300">
                  <MailCheck className="h-4 w-4 shrink-0 text-[#E3B98F]" aria-hidden="true" />
                  {t('premium.freeDesc')}
                </p>
              </div>
            </div>
          </aside>

          {/* Form panel */}
          <main className="px-6 py-9 sm:px-10 sm:py-12 lg:col-span-7 lg:px-12">
            <p className="kicker lg:hidden">{t('auth.registerKicker')}</p>
            <h1 className="mt-2 text-[34px] leading-[1.08] sm:text-[42px] lg:mt-0">{t('auth.registerTitle')}</h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-muted">{t('auth.registerSubtitle')}</p>

            <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="mt-8 space-y-5" noValidate>
              {formError ? (
                <p role="alert" className="rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3 text-[13.5px] font-medium text-burgundy-deep">
                  {formError}
                </p>
              ) : null}

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('auth.name')} htmlFor="register-name" error={errorText(errors.displayName?.message)} required>
                  <Input
                    id="register-name"
                    autoComplete="name"
                    placeholder={t('auth.namePlaceholder')}
                    invalid={Boolean(errors.displayName)}
                    {...register('displayName')}
                  />
                </Field>
                <Field label={t('auth.preferredLanguage')} htmlFor="register-language" error={errorText(errors.preferredLocale?.message)}>
                  <Controller
                    control={control}
                    name="preferredLocale"
                    render={({ field }) => (
                      <Select id="register-language" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.preferredLocale)}>
                        <option value="ka">ქართული</option>
                        <option value="en">English</option>
                      </Select>
                    )}
                  />
                </Field>
              </div>

              <Field label={t('auth.email')} htmlFor="register-email" error={errorText(errors.email?.message)} required>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('auth.emailPlaceholder')}
                  invalid={Boolean(errors.email)}
                  {...register('email')}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('auth.password')} htmlFor="register-password" error={errorText(errors.password?.message)} required>
                  <div className="relative">
                    <Input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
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
                <Field label={t('auth.confirmPassword')} htmlFor="register-confirm" error={errorText(errors.confirmPassword?.message)} required>
                  <Input
                    id="register-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t('auth.passwordPlaceholder')}
                    invalid={Boolean(errors.confirmPassword)}
                    {...register('confirmPassword')}
                  />
                </Field>
              </div>

              <div>
                <label
                  htmlFor="register-accept"
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-sm border px-4 py-3.5 text-[13.5px] leading-relaxed transition-colors',
                    errors.acceptNote ? 'border-burgundy bg-burgundy-tint/60 text-burgundy-deep' : 'border-line bg-ivory-100 text-ink-soft',
                  )}
                >
                  <input id="register-accept" type="checkbox" className="checkbox-ink mt-1" aria-invalid={Boolean(errors.acceptNote) || undefined} {...register('acceptNote')} />
                  <span>{t('auth.terms')}</span>
                </label>
                {errors.acceptNote ? (
                  <p role="alert" className="mt-1.5 text-[13px] font-medium text-burgundy">
                    {errorText(errors.acceptNote.message)}
                  </p>
                ) : null}
              </div>

              <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
                {!isSubmitting ? <UserPlus className="h-4 w-4" aria-hidden="true" /> : null}
                {isSubmitting ? t('auth.submittingRegister') : t('auth.submitRegister')}
              </Button>
            </form>

            <p className="mt-6 text-center text-[14px] text-ink-muted sm:text-left">
              {t('auth.haveAccount')}{' '}
              <Link to="/login" state={{ from: redirectTo }} className="font-medium text-burgundy underline-offset-4 hover:underline">
                {t('auth.goLogin')}
                <ArrowRight className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </p>

            {!isSupabaseConfigured ? (
              <p className="mt-8 rounded-sm border border-dashed border-line-strong bg-ivory-100 px-4 py-4 text-[13px] leading-relaxed text-ink-muted">
                {t('auth.demoBody')} {t('auth.demoPasswordHint', { password: DEMO_USERS.admin.password })}
              </p>
            ) : null}
          </main>
        </div>
      </Container>
    </div>
  );
}

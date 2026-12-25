import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Crown, KeyRound, LogOut, Mail, Save, ShieldCheck, UserRound } from 'lucide-react';
import type { Locale } from '@/types';
import { profileSchema, type ProfileValues } from '@/lib/schemas';
import { requestPasswordReset } from '@/lib/api/auth';
import { isSupabaseConfigured } from '@/lib/supabase';
import { describeError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Container } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Field, Input, Select } from '@/components/ui/Form';

export default function ProfilePage() {
  const { t, locale, date, setLanguage } = useLocale();
  const { user, updateProfile, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [formError, setFormError] = useState<string | null>(null);
  const [resetBusy, setResetBusy] = useState(false);
  const [signOutBusy, setSignOutBusy] = useState(false);

  useSeo({ title: t('profile.title'), description: t('profile.subtitle'), noindex: true });

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: user?.displayName ?? '',
      preferredLocale: user?.preferredLocale ?? locale,
    },
  });

  useEffect(() => {
    if (user) {
      reset({ displayName: user.displayName, preferredLocale: user.preferredLocale });
    }
  }, [user, reset]);

  const errorText = (message?: string) => (message ? (message.includes('.') ? t(message) : t(`validation.${message}`)) : undefined);

  if (!user) return null;

  const onSubmit = async (values: ProfileValues) => {
    setFormError(null);
    try {
      const updated = await updateProfile({ displayName: values.displayName.trim(), preferredLocale: values.preferredLocale as Locale });
      reset({ displayName: updated.displayName, preferredLocale: updated.preferredLocale });
      if (updated.preferredLocale !== locale) setLanguage(updated.preferredLocale);
      toast.success(t('profile.saved'));
    } catch (err) {
      setFormError(describeError(t, err));
    }
  };

  const handleReset = async () => {
    setResetBusy(true);
    try {
      await requestPasswordReset(user.email);
      toast.success(t('profile.resetSent'));
    } catch (err) {
      if (isSupabaseConfigured) toast.error(describeError(t, err));
      else toast.info(t('profile.resetDemo'));
    } finally {
      setResetBusy(false);
    }
  };

  const handleSignOut = async () => {
    setSignOutBusy(true);
    try {
      await signOut();
      toast.success(t('auth.signOutSuccess'));
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(describeError(t, err));
      setSignOutBusy(false);
    }
  };

  const initials = user.displayName.trim().slice(0, 2).toUpperCase() || 'GK';

  return (
    <div className="bg-ivory">
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-10 sm:py-14">
          <p className="kicker">{t('profile.kicker')}</p>
          <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-burgundy/20 bg-burgundy-tint font-display text-[24px] font-semibold text-burgundy">
                {initials}
              </span>
              <div>
                <h1 className="text-[34px] leading-[1.06] sm:text-[44px]">{t('profile.title')}</h1>
                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-muted">{t('profile.subtitle')}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={user.role === 'admin' ? 'ink' : 'neutral'} icon={<UserRound className="h-3 w-3" aria-hidden="true" />}>
                {user.role === 'admin' ? t('profile.roleAdmin') : t('profile.roleUser')}
              </Badge>
              <Badge tone={user.plan === 'premium' ? 'burgundy' : 'outline'} icon={<Crown className="h-3 w-3" aria-hidden="true" />}>
                {user.plan === 'premium' ? t('profile.planPremium') : t('profile.planFree')}
              </Badge>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-8 lg:col-span-8">
            {/* Account details */}
            <section className="rounded-sm border border-line bg-paper px-5 py-6 sm:px-8 sm:py-8" aria-labelledby="profile-account-title">
              <h2 id="profile-account-title" className="text-[28px] leading-none">
                {t('profile.accountTitle')}
              </h2>

              <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="mt-6 space-y-5" noValidate>
                {formError ? (
                  <p role="alert" className="rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3 text-[13.5px] font-medium text-burgundy-deep">
                    {formError}
                  </p>
                ) : null}

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={t('profile.displayName')} htmlFor="profile-name" error={errorText(errors.displayName?.message)} required>
                    <Input id="profile-name" autoComplete="name" invalid={Boolean(errors.displayName)} {...register('displayName')} />
                  </Field>
                  <Field label={t('profile.email')} htmlFor="profile-email" hint={t('profile.emailLocked')}>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                      <Input id="profile-email" value={user.email} readOnly disabled className="bg-ivory-200/70 pl-10" />
                    </div>
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={t('profile.preferredLanguage')} htmlFor="profile-language" hint={t('profile.languageHint')} error={errorText(errors.preferredLocale?.message)}>
                    <Controller
                      control={control}
                      name="preferredLocale"
                      render={({ field }) => (
                        <Select id="profile-language" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.preferredLocale)}>
                          <option value="ka">ქართული</option>
                          <option value="en">English</option>
                        </Select>
                      )}
                    />
                  </Field>
                  <div className="rounded-sm border border-line bg-ivory-100 px-4 py-3.5">
                    <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('profile.role')}
                    </p>
                    <p className="mt-1.5 text-[15px] font-medium text-ink">{user.role === 'admin' ? t('profile.roleAdmin') : t('profile.roleUser')}</p>
                    <p className="mt-1 text-[12.5px] text-ink-muted">{t('profile.memberSince', { date: date(user.createdAt) })}</p>
                  </div>
                </div>

                {!isSupabaseConfigured ? (
                  <p className="rounded-sm border border-dashed border-line-strong bg-ivory-100 px-4 py-3 text-[13px] leading-relaxed text-ink-muted">{t('profile.demoNote')}</p>
                ) : null}

                <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
                  <Button type="submit" loading={isSubmitting} disabled={!isDirty && !isSubmitting}>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {isSubmitting ? t('common.saving') : t('profile.saveChanges')}
                  </Button>
                  {isDirty ? (
                    <Button
                      variant="ghost"
                      onClick={() => reset({ displayName: user.displayName, preferredLocale: user.preferredLocale })}
                    >
                      {t('common.cancel')}
                    </Button>
                  ) : null}
                </div>
              </form>
            </section>

            {/* Security */}
            <section className="rounded-sm border border-line bg-paper px-5 py-6 sm:px-8 sm:py-8" aria-labelledby="profile-security-title">
              <h2 id="profile-security-title" className="flex items-center gap-2.5 text-[28px] leading-none">
                <KeyRound className="h-5 w-5 text-burgundy" aria-hidden="true" />
                {t('profile.securityTitle')}
              </h2>
              <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-ink-muted">{t('profile.securityBody')}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button variant="outline" onClick={() => void handleReset()} loading={resetBusy}>
                  {t('profile.sendReset')}
                </Button>
                {!isSupabaseConfigured ? <span className="text-[12.5px] text-ink-muted">{t('profile.resetDemo')}</span> : null}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-sm border border-line bg-ink px-6 py-6 text-ivory-100">
              <Crown className="h-5 w-5 text-[#E3B98F]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-[24px] font-semibold leading-tight text-ivory-50">{t('profile.upgradeTitle')}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ivory-300">{t('profile.upgradeBody')}</p>
              <div className="mt-4">
                <Badge tone="outline" className="border-ivory-50/25 text-ivory-100">
                  {user.plan === 'premium' ? t('profile.planPremium') : t('profile.planFree')}
                </Badge>
              </div>
              <ButtonLink to="/premium" variant="secondary" size="sm" className="mt-5 w-full bg-ivory-50 text-ink hover:bg-ivory-200">
                {t('profile.upgradeCta')}
              </ButtonLink>
            </div>

            <div className="rounded-sm border border-line bg-paper px-6 py-6">
              <h2 className="flex items-center gap-2 font-display text-[22px] font-semibold leading-tight">
                <ShieldCheck className="h-5 w-5 text-burgundy" aria-hidden="true" />
                {t('profile.dangerTitle')}
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{t('profile.dangerBody')}</p>
              <Button variant="danger" className="mt-4" onClick={() => void handleSignOut()} loading={signOutBusy} fullWidth>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t('nav.signOut')}
              </Button>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}

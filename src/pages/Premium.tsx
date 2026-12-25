import { useState } from 'react';
import { Check, Crown, Info, Minus, Sparkles } from 'lucide-react';
import type { PlanTier } from '@/types';
import { requestPremiumEarlyAccess, setDemoPlan } from '@/lib/api/auth';
import { AI_FREE_DAILY_LIMIT, AI_PREMIUM_DAILY_LIMIT } from '@/lib/api/ai';
import { isSupabaseConfigured } from '@/lib/supabase';
import { describeError } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Container, Ornament } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface FaqItem {
  q: string;
  a: string;
}

export default function PremiumPage() {
  const { t } = useLocale();
  const { user, applyUser } = useAuth();
  const toast = useToast();

  const [requesting, setRequesting] = useState(false);
  const [requested, setRequested] = useState(false);
  const [switching, setSwitching] = useState(false);

  useSeo({ title: t('premium.title'), description: t('premium.subtitle') });

  const list = (key: string): string[] => {
    const value = t(key, { returnObjects: true }) as unknown;
    return Array.isArray(value) ? (value as string[]) : [];
  };

  const freeFeatures = list('premium.freeFeatures');
  const premiumFeatures = list('premium.premiumFeatures');
  const faq = list('premium.faq') as unknown as FaqItem[];

  const currentPlan: PlanTier | null = user?.plan ?? null;
  const isPremium = currentPlan === 'premium';

  const handleEarlyAccess = async () => {
    if (!user) return;
    setRequesting(true);
    try {
      await requestPremiumEarlyAccess(user);
      setRequested(true);
      toast.success(t('premium.requestSent', { email: user.email }));
    } catch (err) {
      toast.error(describeError(t, err) || t('premium.requestFailed'));
    } finally {
      setRequesting(false);
    }
  };

  const handleDemoPlan = async (plan: PlanTier) => {
    if (!user) return;
    setSwitching(true);
    try {
      const updated = await setDemoPlan(user.id, plan);
      applyUser(updated);
      toast.success(t(plan === 'premium' ? 'premium.demoUpgraded' : 'premium.demoDowngraded'));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="bg-ivory">
      {/* Header */}
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-12 text-center sm:py-16">
          <p className="kicker">{t('premium.kicker')}</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-[38px] leading-[1.06] sm:text-[54px]">{t('premium.title')}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-muted">{t('premium.subtitle')}</p>
          <Ornament className="mx-auto mt-8 max-w-[180px]" />
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        {/* Plan cards */}
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {/* Free */}
          <article className="flex flex-col rounded-sm border border-line bg-paper p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[28px] font-semibold leading-none text-ink">{t('premium.freeName')}</h2>
              {currentPlan === 'free' ? <Badge tone="olive">{t('premium.currentPlan')}</Badge> : null}
            </div>
            <p className="mt-5 flex items-baseline gap-2">
              <span className="font-display text-[46px] font-semibold leading-none text-ink">{t('premium.freePrice')}</span>
              <span className="text-[13.5px] text-ink-muted">{t('premium.freePeriod')}</span>
            </p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">{t('premium.freeDesc')}</p>

            <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-[14.5px] leading-relaxed text-ink-soft">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              {!user ? (
                <ButtonLink to="/register" state={{ from: '/premium' }} variant="outline" fullWidth>
                  {t('premium.freeCtaGuest')}
                </ButtonLink>
              ) : currentPlan === 'free' ? (
                <Button variant="outline" fullWidth disabled>
                  {t('premium.freeCta')}
                </Button>
              ) : !isSupabaseConfigured ? (
                <Button variant="outline" fullWidth loading={switching} onClick={() => void handleDemoPlan('free')}>
                  {t('premium.demoDowngrade')}
                </Button>
              ) : (
                <p className="text-center text-[13px] text-ink-muted">{t('premium.note')}</p>
              )}
            </div>
          </article>

          {/* Premium */}
          <article className="relative flex flex-col overflow-hidden rounded-sm border border-ink bg-ink p-6 text-ivory-100 shadow-lift sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-burgundy/40 blur-3xl" aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-[28px] font-semibold leading-none text-ivory-50">
                <Crown className="h-5 w-5 text-[#E3B98F]" aria-hidden="true" />
                {t('premium.premiumName')}
              </h2>
              {isPremium ? <Badge tone="gold">{t('premium.currentPlan')}</Badge> : <Badge tone="burgundy">{t('premium.kicker')}</Badge>}
            </div>
            <p className="relative mt-5 flex items-baseline gap-2">
              <span className="font-display text-[46px] font-semibold leading-none text-ivory-50">{t('premium.premiumPrice')}</span>
              <span className="text-[13.5px] text-ivory-300">{t('premium.premiumPeriod')}</span>
            </p>
            <p className="relative mt-3 text-[14.5px] leading-relaxed text-ivory-300">{t('premium.premiumDesc')}</p>

            <ul className="relative mt-6 flex-1 space-y-3 border-t border-ivory-50/15 pt-6">
              {premiumFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-[14.5px] leading-relaxed text-ivory-100">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#E3B98F]" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="relative mt-7 space-y-3">
              {isPremium ? (
                <Button variant="secondary" fullWidth disabled className="bg-ivory-50/15 text-ivory-100">
                  {t('premium.premiumCtaActive')}
                </Button>
              ) : !user ? (
                <ButtonLink to="/register" state={{ from: '/premium' }} variant="secondary" fullWidth className="bg-ivory-50 text-ink hover:bg-ivory-200">
                  {t('premium.premiumCta')}
                </ButtonLink>
              ) : (
                <Button
                  variant="secondary"
                  fullWidth
                  loading={requesting}
                  disabled={requested}
                  onClick={() => void handleEarlyAccess()}
                  className="bg-ivory-50 text-ink hover:bg-ivory-200"
                >
                  {requested ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      {t('premium.currentPlan')}
                    </>
                  ) : (
                    t('premium.premiumCta')
                  )}
                </Button>
              )}
              {!isSupabaseConfigured && user && !isPremium ? (
                <Button
                  variant="ghost"
                  fullWidth
                  loading={switching}
                  onClick={() => void handleDemoPlan('premium')}
                  className="text-ivory-100 hover:bg-ivory-50/10"
                >
                  {t('premium.demoUpgrade')}
                </Button>
              ) : null}
            </div>
          </article>
        </div>

        {/* Honest checkout note */}
        <div className="mx-auto mt-8 flex max-w-4xl items-start gap-3.5 rounded-sm border border-[#C8963E]/40 bg-[#FBF3E2] px-5 py-4 text-[#6B4E1E]">
          <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t('premium.checkoutTitle')}</p>
            <p className="mt-1 text-[13.5px] leading-relaxed">{t('premium.checkoutBody')}</p>
            {!isSupabaseConfigured ? <p className="mt-1.5 text-[13.5px] leading-relaxed">{t('premium.checkoutDemoNote')}</p> : null}
          </div>
        </div>

        {/* Limits comparison */}
        <div className="mx-auto mt-12 max-w-4xl">
          <h2 className="text-center text-[28px] leading-tight">{t('ai.usageTitle')}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-sm border border-line bg-paper px-5 py-5 text-center">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('premium.freeName')}</p>
              <p className="mt-2 font-display text-[40px] font-semibold leading-none text-ink">{AI_FREE_DAILY_LIMIT}</p>
              <p className="mt-2 text-[13px] text-ink-muted">{t('ai.usageReset')}</p>
            </div>
            <div className="rounded-sm border border-burgundy/25 bg-burgundy-tint px-5 py-5 text-center">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-burgundy">{t('premium.premiumName')}</p>
              <p className="mt-2 font-display text-[40px] font-semibold leading-none text-burgundy">{AI_PREMIUM_DAILY_LIMIT}</p>
              <p className="mt-2 text-[13px] text-ink-muted">{t('ai.usageReset')}</p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <section className="mx-auto mt-14 max-w-3xl" aria-labelledby="premium-faq-title">
          <h2 id="premium-faq-title" className="text-center text-[30px] leading-tight">
            {t('premium.faqTitle')}
          </h2>
          <div className="mt-7 divide-y divide-line border-y border-line">
            {faq.map((item, index) => (
              <details key={index} className="group py-1" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-[20px] font-semibold leading-snug text-ink transition-colors hover:text-burgundy [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition-colors group-open:border-burgundy group-open:bg-burgundy-tint group-open:text-burgundy">
                    <Minus className="h-3.5 w-3.5 group-open:hidden" aria-hidden="true" />
                    <Check className="hidden h-3.5 w-3.5 group-open:block" aria-hidden="true" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 text-[14.5px] leading-relaxed text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
          <p className={cn('mt-6 text-center text-[12.5px] text-ink-muted')}>{t('premium.note')}</p>
        </section>
      </Container>
    </div>
  );
}

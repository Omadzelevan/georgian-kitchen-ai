import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/hooks/useLocale';
import { isSupabaseConfigured } from '@/lib/supabase';
import { BrandMark } from './Header';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Footer() {
  const { t } = useLocale();
  const { user } = useAuth();
  const year = new Date().getFullYear();

  const exploreLinks = [
    { to: '/recipes', label: t('nav.recipes') },
    { to: '/regions', label: t('nav.regions') },
    { to: '/ai-chef', label: t('nav.aiChef') },
    { to: '/videos', label: t('nav.videos') },
  ];

  const accountLinks = [
    { to: '/my-kitchen', label: t('nav.myKitchen') },
    { to: '/favorites', label: t('nav.favorites') },
    { to: '/shopping-list', label: t('nav.shoppingList') },
    { to: '/profile', label: t('nav.profile') },
  ];

  const platformLinks = [
    { to: '/premium', label: t('nav.premium') },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: t('nav.admin') }] : []),
    ...(user ? [] : [{ to: '/register', label: t('nav.signUp') }]),
  ];

  return (
    <footer className="mt-20 border-t border-line bg-ivory-200/60">
      <div className="mx-auto w-full max-w-site px-5 py-14 sm:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3" aria-label={t('brand.name')}>
              <BrandMark />
              <span className="flex items-baseline gap-1.5">
                <span className="font-display text-[23px] font-semibold leading-none text-ink">{t('brand.name')}</span>
                <span className="font-display text-[18px] font-medium italic leading-none text-burgundy">{t('brand.ai')}</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">{t('footer.blurb')}</p>
            {!isSupabaseConfigured ? (
              <p className="mt-4 inline-block border border-olive/30 bg-olive-tint px-3 py-2 text-[12.5px] leading-relaxed text-olive-dark">
                {t('footer.demoNote')}
              </p>
            ) : null}
          </div>

          <nav aria-label={t('footer.explore')} className="lg:col-span-1">
            <h2 className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-ink-muted">{t('footer.explore')}</h2>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-ink-soft transition-colors hover:text-burgundy">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t('footer.account')} className="lg:col-span-2">
            <h2 className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-ink-muted">{t('footer.account')}</h2>
            <ul className="mt-4 space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-ink-soft transition-colors hover:text-burgundy">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-5">
            <h2 className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-ink-muted">{t('footer.disclaimerTitle')}</h2>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">{t('footer.disclaimer')}</p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{t('footer.videosCredit')}</p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {platformLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-[13px] font-medium text-burgundy underline-offset-4 hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-5 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-muted">{t('footer.rights', { year })}</p>
          <div className="flex items-center gap-3">
            <span className="text-xs text-ink-muted">{t('footer.langLabel')}</span>
            <LanguageSwitcher full />
          </div>
        </div>
      </div>
    </footer>
  );
}

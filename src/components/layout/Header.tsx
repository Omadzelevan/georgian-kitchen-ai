import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, ShieldCheck, ShoppingBasket, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useLocale } from '@/hooks/useLocale';
import { describeError } from '@/lib/errors';
import { isSupabaseConfigured } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { LanguageSwitcher } from './LanguageSwitcher';

export const NAV_ITEMS = [
  { to: '/recipes', key: 'nav.recipes' },
  { to: '/regions', key: 'nav.regions' },
  { to: '/ai-chef', key: 'nav.aiChef' },
  { to: '/videos', key: 'nav.videos' },
  { to: '/my-kitchen', key: 'nav.myKitchen' },
] as const;

/** Original monogram: a pleated khinkali silhouette inside a burgundy seal. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('h-9 w-9 shrink-0', className)} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#803D35" />
      <circle cx="20" cy="20" r="16.5" fill="none" stroke="#F7F4ED" strokeOpacity="0.35" strokeWidth="0.8" />
      <path
        d="M 9.5 24.5 C 9 20 13.5 16.5 17.5 13.5 C 18.6 12.6 19.2 11.2 20 9.5 C 20.8 11.2 21.4 12.6 22.5 13.5 C 26.5 16.5 31 20 30.5 24.5 C 28 29 12 29 9.5 24.5 Z"
        fill="#F7F4ED"
      />
      <path d="M 17 14.5 C 15.5 18 14.5 21.5 14 25.5 M 20 12.5 C 20 17 20 21 20 26.5 M 23 14.5 C 24.5 18 25.5 21.5 26 25.5" fill="none" stroke="#803D35" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="20" cy="9.2" rx="2.2" ry="1.5" fill="#F7F4ED" />
    </svg>
  );
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function Header() {
  const { t } = useLocale();
  const { user, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success(t('auth.signOutSuccess'));
      setAccountOpen(false);
      navigate('/');
    } catch (error) {
      toast.error(describeError(t, error));
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative py-1 text-[14.5px] font-medium transition-colors',
      isActive ? 'text-ink after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:bg-burgundy' : 'text-ink-soft hover:text-ink',
    );

  const menuLinkClass = 'flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-ivory hover:text-ink';

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/90">
      <div className="mx-auto flex h-[72px] w-full max-w-site items-center justify-between gap-4 px-5 sm:px-8">
        {/* Brand */}
        <Link to="/" className="group flex min-w-0 items-center gap-3" aria-label={t('brand.name')}>
          <BrandMark className="transition-transform duration-300 ease-editorial group-hover:-rotate-6" />
          <span className="min-w-0">
            <span className="flex items-baseline gap-1.5">
              <span className="truncate font-display text-[21px] font-semibold leading-none tracking-[-0.01em] text-ink sm:text-[23px]">
                {t('brand.name')}
              </span>
              <span className="font-display text-[17px] font-medium italic leading-none text-burgundy">{t('brand.ai')}</span>
            </span>
            <span className="mt-1 hidden text-[11.5px] leading-none text-ink-muted xl:block">{t('brand.tagline')}</span>
          </span>
          {!isSupabaseConfigured ? (
            <Badge tone="olive" className="ml-1 hidden normal-case tracking-normal md:inline-flex">
              {t('common.demo')}
            </Badge>
          ) : null}
        </Link>

        {/* Desktop nav */}
        <nav aria-label={t('nav.menu')} className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />

          {user ? (
            <div className="relative hidden lg:block" ref={accountRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((value) => !value)}
                className="flex items-center gap-2 rounded-sm border border-transparent px-1.5 py-1 transition-colors hover:border-line hover:bg-paper/60"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy text-[12px] font-semibold text-ivory-50">
                  {initialsOf(user.displayName)}
                </span>
                <span className="max-w-[110px] truncate text-sm font-medium text-ink">{user.displayName}</span>
                <ChevronDown className={cn('h-4 w-4 text-ink-muted transition-transform', accountOpen && 'rotate-180')} aria-hidden="true" />
              </button>
              {accountOpen ? (
                <div role="menu" className="absolute right-0 top-[calc(100%+10px)] w-64 animate-fade-in rounded-sm border border-line bg-paper p-1.5 shadow-lift">
                  <div className="border-b border-line px-3 pb-2.5 pt-2">
                    <p className="truncate text-sm font-medium text-ink">{user.displayName}</p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                  </div>
                  <div className="py-1.5">
                    <Link to="/my-kitchen" role="menuitem" className={menuLinkClass}>
                      <UserIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" /> {t('nav.myKitchen')}
                    </Link>
                    <Link to="/favorites" role="menuitem" className={menuLinkClass}>
                      <Heart className="h-4 w-4 text-ink-muted" aria-hidden="true" /> {t('nav.favorites')}
                    </Link>
                    <Link to="/shopping-list" role="menuitem" className={menuLinkClass}>
                      <ShoppingBasket className="h-4 w-4 text-ink-muted" aria-hidden="true" /> {t('nav.shoppingList')}
                    </Link>
                    <Link to="/profile" role="menuitem" className={menuLinkClass}>
                      <UserIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" /> {t('nav.profile')}
                    </Link>
                    {user.role === 'admin' ? (
                      <Link to="/admin" role="menuitem" className={menuLinkClass}>
                        <ShieldCheck className="h-4 w-4 text-burgundy" aria-hidden="true" /> {t('nav.admin')}
                      </Link>
                    ) : null}
                  </div>
                  <div className="border-t border-line pt-1.5">
                    <button type="button" role="menuitem" onClick={handleSignOut} className={cn(menuLinkClass, 'w-full text-left')}>
                      <LogOut className="h-4 w-4 text-ink-muted" aria-hidden="true" /> {t('nav.signOut')}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <ButtonLink to="/login" variant="ghost" size="sm">
                {t('nav.signIn')}
              </ButtonLink>
              <ButtonLink to="/register" variant="primary" size="sm">
                {t('nav.signUp')}
              </ButtonLink>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-line text-ink transition-colors hover:border-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div id="mobile-menu" className="absolute inset-x-0 top-full max-h-[calc(100vh-72px)] overflow-y-auto border-b border-line bg-ivory shadow-lift lg:hidden">
          <nav aria-label={t('nav.menu')} className="mx-auto w-full max-w-site px-5 py-4 sm:px-8">
            <ul className="divide-y divide-line/70">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn('flex items-center justify-between py-3.5 font-display text-[22px] font-medium', isActive ? 'text-burgundy' : 'text-ink')
                    }
                  >
                    {t(item.key)}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between gap-4">
              <LanguageSwitcher full />
              {user ? (
                <span className="truncate text-sm text-ink-muted">{user.email}</span>
              ) : null}
            </div>

            <div className="mt-5 border-t border-line pt-5">
              {user ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/favorites" className="flex items-center gap-2 rounded-sm border border-line bg-paper px-3 py-2.5 text-sm text-ink">
                      <Heart className="h-4 w-4 text-burgundy" aria-hidden="true" /> {t('nav.favorites')}
                    </Link>
                    <Link to="/shopping-list" className="flex items-center gap-2 rounded-sm border border-line bg-paper px-3 py-2.5 text-sm text-ink">
                      <ShoppingBasket className="h-4 w-4 text-burgundy" aria-hidden="true" /> {t('nav.shoppingList')}
                    </Link>
                    <Link to="/profile" className="flex items-center gap-2 rounded-sm border border-line bg-paper px-3 py-2.5 text-sm text-ink">
                      <UserIcon className="h-4 w-4 text-burgundy" aria-hidden="true" /> {t('nav.profile')}
                    </Link>
                    {user.role === 'admin' ? (
                      <Link to="/admin" className="flex items-center gap-2 rounded-sm border border-line bg-paper px-3 py-2.5 text-sm text-ink">
                        <LayoutDashboard className="h-4 w-4 text-burgundy" aria-hidden="true" /> {t('nav.admin')}
                      </Link>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center justify-center gap-2 rounded-sm border border-line-strong px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> {t('nav.signOut')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <ButtonLink to="/login" variant="outline" fullWidth>
                    {t('nav.signIn')}
                  </ButtonLink>
                  <ButtonLink to="/register" variant="primary" fullWidth>
                    {t('nav.signUp')}
                  </ButtonLink>
                </div>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

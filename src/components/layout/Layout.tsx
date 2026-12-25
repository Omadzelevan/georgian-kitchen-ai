import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { Header } from './Header';
import { Footer } from './Footer';

/** Reset scroll position on route changes (but not when only the query string changes). */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function Layout() {
  const { t } = useLocale();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        {t('common.skipToContent')}
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/hooks/useLocale';
import { Container } from '@/components/ui/Section';
import { PageLoader } from '@/components/ui/Feedback';
import { ButtonLink } from '@/components/ui/Button';

/** Route guard for authenticated areas (favorites, kitchen, shopping list, profile). */
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Outlet />;
}

/**
 * Admin guard. This is a UX convenience only: every privileged query and
 * mutation is additionally protected by RLS policies / security-definer checks.
 */
export function AdminRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { t } = useLocale();
  if (loading) return <PageLoader />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (user.role !== 'admin') {
    return (
      <Container className="py-20">
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-sm border border-line bg-paper px-6 py-12 text-center">
          <ShieldAlert className="h-8 w-8 text-burgundy" aria-hidden="true" />
          <h1 className="mt-4 text-[30px] leading-tight">{t('admin.forbiddenTitle')}</h1>
          <p className="mt-2 text-sm text-ink-muted">{t('admin.forbiddenBody')}</p>
          <ButtonLink to="/" variant="outline" className="mt-6">
            {t('notFound.cta')}
          </ButtonLink>
        </div>
      </Container>
    );
  }
  return <Outlet />;
}

import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, BarChart3, FileText, LayoutDashboard, MessageSquare, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { Container } from '@/components/ui/Section';

const TABS = [
  { to: '/admin', end: true, labelKey: 'admin.navOverview', icon: LayoutDashboard },
  { to: '/admin/recipes', end: false, labelKey: 'admin.navRecipes', icon: FileText },
  { to: '/admin/comments', end: false, labelKey: 'admin.navComments', icon: MessageSquare },
  { to: '/admin/usage', end: false, labelKey: 'admin.navUsage', icon: BarChart3 },
] as const;

export default function AdminLayout() {
  const { t } = useLocale();

  return (
    <div className="min-h-[70vh] bg-ivory">
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-8 sm:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="kicker">{t('admin.kicker')}</p>
              <h1 className="mt-3 text-[34px] leading-[1.05] sm:text-[44px]">{t('admin.title')}</h1>
              <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-ink-muted">{t('admin.subtitle')}</p>
            </div>
            <NavLink
              to="/"
              className="inline-flex items-center gap-1.5 self-start text-[13.5px] font-medium text-ink-soft transition-colors hover:text-burgundy lg:self-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('admin.backToSite')}
            </NavLink>
          </div>

          <nav aria-label={t('admin.title')} className="mt-7 flex flex-wrap gap-1.5 border-t border-line pt-5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-2 rounded-sm border px-4 py-2.5 text-[14px] font-medium transition-colors',
                      isActive
                        ? 'border-ink bg-ink text-ivory-50'
                        : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink',
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t(tab.labelKey)}
                </NavLink>
              );
            })}
          </nav>

          {!isSupabaseConfigured ? (
            <p className="mt-5 flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong bg-paper px-4 py-3 text-[13px] leading-relaxed text-ink-muted">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
              {t('admin.catalogFallback')}
            </p>
          ) : null}
        </Container>
      </section>

      <Container className="py-8 sm:py-10">
        <Outlet />
      </Container>
    </div>
  );
}

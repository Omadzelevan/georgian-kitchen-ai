import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  FilePlus2,
  FileText,
  MessageSquare,
  PenLine,
  Sparkles,
  Users,
} from 'lucide-react';
import type { AdminOverviewStats, RecipeComment } from '@/types';
import { getAdminOverview } from '@/lib/api/admin';
import { adminListComments } from '@/lib/api/community';
import { describeError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { ErrorState, Skeleton } from '@/components/ui/Feedback';

export default function AdminOverviewPage() {
  const { t, date } = useLocale();
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [comments, setComments] = useState<RecipeComment[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useSeo({ title: t('admin.title'), noindex: true });

  useEffect(() => {
    let active = true;
    setError(null);
    Promise.all([getAdminOverview(), adminListComments()])
      .then(([overview, commentList]) => {
        if (!active) return;
        setStats(overview);
        setComments(commentList.slice(0, 5));
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (error) return <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />;

  const cards = stats
    ? [
        { label: t('admin.statRecipes'), value: stats.recipesTotal, icon: FileText, hint: `${stats.recipesPublished} ${t('admin.statusPublished').toLowerCase()} · ${stats.recipesDraft} ${t('admin.statusDraft').toLowerCase()}` },
        { label: t('admin.statPublished'), value: stats.recipesPublished, icon: PenLine },
        { label: t('admin.statDrafts'), value: stats.recipesDraft, icon: FileText },
        { label: t('admin.statUsers'), value: stats.usersTotal, icon: Users },
        { label: t('admin.statPendingComments'), value: stats.commentsPending, icon: MessageSquare },
        { label: t('admin.statAiToday'), value: stats.aiRequestsToday, icon: Sparkles },
      ]
    : [];

  const quickActions = [
    { to: '/admin/recipes/new', label: t('admin.newRecipe'), icon: FilePlus2 },
    { to: '/admin/recipes', label: t('admin.manageRecipes'), icon: FileText },
    { to: '/admin/comments', label: t('admin.moderateComments'), icon: MessageSquare },
    { to: '/admin/usage', label: t('admin.viewUsage'), icon: BarChart3 },
  ];

  return (
    <div className="space-y-8">
      {/* Stat cards */}
      <section aria-label={t('admin.navOverview')}>
        {!stats ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-32 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="rounded-sm border border-line bg-paper p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">{card.label}</p>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-ivory-50 text-burgundy">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-[40px] font-semibold leading-none text-ink">{card.value}</p>
                  {card.hint ? <p className="mt-2 text-[12.5px] text-ink-muted">{card.hint}</p> : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent comments */}
        <section className="rounded-sm border border-line bg-paper lg:col-span-8" aria-labelledby="admin-recent-comments">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <h2 id="admin-recent-comments" className="font-display text-[22px] font-semibold leading-tight">
              {t('admin.recentComments')}
            </h2>
            <ButtonLink to="/admin/comments" variant="ghost" size="sm">
              {t('admin.moderateComments')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ButtonLink>
          </div>
          {!comments ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : comments.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-muted">{t('admin.recentCommentsEmpty')}</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {comments.map((comment) => (
                <li key={comment.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <span className="text-[14px] font-semibold text-ink">{comment.authorName}</span>
                    <span className="text-[12.5px] text-ink-muted">{date(comment.createdAt)}</span>
                    <Badge
                      tone={comment.status === 'published' ? 'olive' : comment.status === 'pending' ? 'gold' : 'neutral'}
                    >
                      {comment.status === 'published'
                        ? t('admin.commentStatusPublished')
                        : comment.status === 'pending'
                          ? t('admin.commentStatusPending')
                          : t('admin.commentStatusHidden')}
                    </Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-ink-soft">{comment.body}</p>
                  <Link
                    to={`/recipes/${comment.recipeSlug}`}
                    className="mt-1.5 inline-block text-[12.5px] font-medium text-burgundy underline-offset-4 hover:underline"
                  >
                    {t('admin.commentOn', { recipe: comment.recipeSlug })}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quick actions */}
        <section className="rounded-sm border border-line bg-paper lg:col-span-4" aria-labelledby="admin-quick-actions">
          <div className="border-b border-line px-5 py-4">
            <h2 id="admin-quick-actions" className="font-display text-[22px] font-semibold leading-tight">
              {t('admin.quickActions')}
            </h2>
          </div>
          <div className="grid gap-2 p-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group flex items-center justify-between gap-3 rounded-sm border border-line bg-ivory-50 px-4 py-3 text-[14px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory-50"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-burgundy group-hover:text-[#E3B98F]" aria-hidden="true" />
                    {action.label}
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

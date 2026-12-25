import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, MessageSquare, Trash2 } from 'lucide-react';
import type { CommentStatus, RecipeComment } from '@/types';
import { adminDeleteComment, adminListComments, adminUpdateCommentStatus } from '@/lib/api/community';
import { describeError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/context/ToastContext';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';

const STATUS_TONE: Record<CommentStatus, BadgeTone> = {
  published: 'olive',
  pending: 'gold',
  hidden: 'neutral',
};

type FilterKey = 'all' | CommentStatus;

export default function AdminCommentsPage() {
  const { t, date } = useLocale();
  const toast = useToast();

  const [comments, setComments] = useState<RecipeComment[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  useSeo({ title: t('admin.commentsTitle'), noindex: true });

  useEffect(() => {
    let active = true;
    setError(null);
    adminListComments()
      .then((list) => {
        if (active) setComments(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const counts = useMemo(() => {
    const list = comments ?? [];
    return {
      all: list.length,
      published: list.filter((comment) => comment.status === 'published').length,
      pending: list.filter((comment) => comment.status === 'pending').length,
      hidden: list.filter((comment) => comment.status === 'hidden').length,
    };
  }, [comments]);

  const filtered = useMemo(() => {
    if (!comments) return [];
    if (filter === 'all') return comments;
    return comments.filter((comment) => comment.status === filter);
  }, [comments, filter]);

  const statusLabel = (status: CommentStatus) =>
    status === 'published'
      ? t('admin.commentStatusPublished')
      : status === 'pending'
        ? t('admin.commentStatusPending')
        : t('admin.commentStatusHidden');

  const changeStatus = useCallback(
    async (comment: RecipeComment, status: CommentStatus) => {
      setBusyId(comment.id);
      try {
        await adminUpdateCommentStatus(comment.id, status);
        setComments((current) =>
          current ? current.map((item) => (item.id === comment.id ? { ...item, status } : item)) : current,
        );
        toast.success(t('admin.commentUpdated'));
      } catch (err) {
        toast.error(describeError(t, err));
      } finally {
        setBusyId(null);
      }
    },
    [toast, t],
  );

  const handleDelete = useCallback(
    async (comment: RecipeComment) => {
      if (!window.confirm(t('admin.deleteCommentConfirm'))) return;
      setBusyId(comment.id);
      try {
        await adminDeleteComment(comment.id);
        setComments((current) => (current ? current.filter((item) => item.id !== comment.id) : current));
        toast.success(t('admin.commentDeleted'));
      } catch (err) {
        toast.error(describeError(t, err));
      } finally {
        setBusyId(null);
      }
    },
    [toast, t],
  );

  if (error) return <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[28px] leading-tight">{t('admin.commentsTitle')}</h2>
        <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-ink-muted">{t('admin.commentsSubtitle')}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-sm border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-soft">
          <MessageSquare className="h-4 w-4 text-burgundy" aria-hidden="true" />
          {t('admin.commentsTitle')}
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('admin.commentsTitle')}>
          {(['all', 'pending', 'published', 'hidden'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={
                filter === key
                  ? 'rounded-sm border border-ink bg-ink px-3 py-1.5 text-[12.5px] font-medium text-ivory-50'
                  : 'rounded-sm border border-line bg-ivory-50 px-3 py-1.5 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink'
              }
            >
              {key === 'all' ? t('admin.filterAll') : statusLabel(key)} ({counts[key]})
            </button>
          ))}
        </div>
      </div>

      {!comments ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState artwork="generic" title={t('admin.noComments')} />
      ) : (
        <ul className="space-y-3">
          {filtered.map((comment) => {
            const busy = busyId === comment.id;
            return (
              <li key={comment.id} className="rounded-sm border border-line bg-paper px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <span className="text-[14.5px] font-semibold text-ink">{comment.authorName}</span>
                      <Badge tone={STATUS_TONE[comment.status]}>{statusLabel(comment.status)}</Badge>
                      <span className="text-[12.5px] text-ink-muted">{date(comment.createdAt)}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line break-words text-[14.5px] leading-relaxed text-ink-soft">{comment.body}</p>
                    <Link
                      to={`/recipes/${comment.recipeSlug}`}
                      className="mt-2 inline-block text-[12.5px] font-medium text-burgundy underline-offset-4 hover:underline"
                    >
                      {t('admin.commentOn', { recipe: comment.recipeSlug })}
                    </Link>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
                    {comment.status !== 'published' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => void changeStatus(comment, 'published')}
                        className="h-8 px-2.5 text-[12.5px] text-olive-dark hover:bg-olive-tint"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('admin.publishComment')}
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => void changeStatus(comment, 'hidden')}
                        className="h-8 px-2.5 text-[12.5px]"
                      >
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('admin.hideComment')}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleDelete(comment)}
                      className="h-8 px-2.5 text-[12.5px] text-burgundy hover:bg-burgundy-tint hover:text-burgundy"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('admin.deleteComment')}
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

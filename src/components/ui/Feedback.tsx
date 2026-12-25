import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { FoodArtwork, type ArtworkVariant } from '@/components/FoodArtwork';
import { Button } from './Button';

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-burgundy', className)} aria-hidden="true" />;
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-ink-muted" role="status" aria-live="polite">
      <Spinner className="h-6 w-6" />
      {label ? <p className="text-sm">{label}</p> : null}
    </div>
  );
}

export function ErrorState({ title, message, onRetry }: { title?: string; message: string; onRetry?: () => void }) {
  const { t } = useLocale();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-14 text-center" role="alert">
      <AlertCircle className="h-7 w-7 text-burgundy" aria-hidden="true" />
      <h2 className="text-2xl">{title ?? t('common.error')}</h2>
      <p className="text-sm text-ink-muted">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          {t('common.tryAgain')}
        </Button>
      ) : null}
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  body?: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  artwork?: ArtworkVariant;
  className?: string;
}

export function EmptyState({ title, body, action, secondaryAction, artwork, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center rounded-sm border border-line bg-paper px-6 py-12 text-center', className)}>
      {artwork ? (
        <div className="mb-6 h-36 w-52 overflow-hidden rounded-sm border border-line">
          <FoodArtwork variant={artwork} />
        </div>
      ) : null}
      <h3 className="text-[24px] leading-tight">{title}</h3>
      {body ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">{body}</p> : null}
      {action || secondaryAction ? (
        <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-sm', className)} aria-hidden="true" />;
}

export function RecipeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-sm border border-line bg-paper">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

/**
 * SmartImage renders a real photo when available and falls back to original
 * SVG editorial artwork when the source is missing or fails to load.
 */
export interface SmartImageProps {
  src?: string | null;
  alt: string;
  variant?: ArtworkVariant;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

export function SmartImage({ src, alt, variant = 'generic', className, imgClassName, eager = false }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;
  return (
    <div className={cn('relative overflow-hidden bg-ivory-200', className)}>
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      ) : (
        <FoodArtwork variant={variant} title={alt} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}

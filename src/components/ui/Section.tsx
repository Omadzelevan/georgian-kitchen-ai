import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Container({ className, children, as: Tag = 'div' }: { className?: string; children: ReactNode; as?: ElementType }) {
  return <Tag className={cn('mx-auto w-full max-w-site px-5 sm:px-8', className)}>{children}</Tag>;
}

export interface SectionHeadingProps {
  kicker?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  titleAs?: ElementType;
}

/** Editorial section header: kicker, serif title, muted subtitle and an optional action. */
export function SectionHeading({ kicker, title, subtitle, action, align = 'left', className, titleAs: Title = 'h2' }: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        centered && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {kicker ? <p className="kicker mb-3">{kicker}</p> : null}
        <Title className="text-[30px] leading-[1.12] sm:text-[38px] lg:text-[42px]">{title}</Title>
        {subtitle ? <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Thin ornamental divider with a small diamond, used sparingly between editorial blocks. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-3 text-ink-faint', className)} aria-hidden="true">
      <span className="h-px flex-1 bg-line" />
      <span className="inline-block h-1.5 w-1.5 rotate-45 border border-current" />
      <span className="h-px w-10 bg-line" />
    </div>
  );
}

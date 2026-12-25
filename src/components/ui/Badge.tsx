import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'burgundy' | 'olive' | 'gold' | 'outline' | 'ink';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-ivory-200 text-ink-soft border-line',
  burgundy: 'bg-burgundy-tint text-burgundy-dark border-burgundy/20',
  olive: 'bg-olive-tint text-olive-dark border-olive/25',
  gold: 'bg-[#F6EBD3] text-[#7A5A22] border-[#C8963E]/30',
  outline: 'bg-transparent text-ink-soft border-line-strong',
  ink: 'bg-ink text-ivory-50 border-ink',
};

export interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
  icon?: ReactNode;
}

export function Badge({ tone = 'neutral', className, children, icon }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-xs border px-2 py-[3px] font-sans text-[11px] font-medium uppercase tracking-[0.08em] leading-none',
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

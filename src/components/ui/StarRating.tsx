import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';

export interface StarRatingProps {
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const starSizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' } as const;

/** Interactive 1–5 star input with hover preview and keyboard support. */
export function StarRating({ value, onChange, disabled = false, size = 'md', label }: StarRatingProps) {
  const { t } = useLocale();
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;

  return (
    <div role="radiogroup" aria-label={label ?? t('recipe.rateThis')} className="inline-flex items-center gap-1" onMouseLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={(value ?? 0) === star}
          aria-label={String(star)}
          disabled={disabled}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onFocus={() => setHover(star)}
          onBlur={() => setHover(null)}
          className={cn(
            'rounded-sm p-0.5 transition-transform duration-150 ease-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy disabled:cursor-not-allowed disabled:opacity-60',
            !disabled && 'hover:scale-110',
          )}
        >
          <Star
            className={cn(starSizes[size], 'transition-colors', star <= shown ? 'fill-[#C8963E] text-[#C8963E]' : 'fill-transparent text-ink-faint')}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}

/** Read-only compact star display (supports fractional averages). */
export function RatingStars({ value, className, size = 'sm' }: { value: number; className?: string; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'md' ? 'h-[18px] w-[18px]' : 'h-3.5 w-3.5';
  const percent = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={cn('relative inline-flex', className)} aria-hidden="true">
      <span className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={cn(sizeClass, 'text-ink-faint/70')} strokeWidth={1.5} fill="transparent" />
        ))}
      </span>
      <span className="absolute inset-0 flex overflow-hidden" style={{ width: `${percent}%` }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={cn(sizeClass, 'shrink-0 fill-[#C8963E] text-[#C8963E]')} strokeWidth={1.5} />
        ))}
      </span>
    </span>
  );
}

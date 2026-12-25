import { Heart } from 'lucide-react';
import { useLocale } from '@/hooks/useLocale';
import { cn } from '@/lib/utils';

export interface FavoriteButtonProps {
  active: boolean;
  onToggle: () => void;
  className?: string;
  tone?: 'floating' | 'plain';
}

/** Heart toggle used on recipe cards and the recipe detail page. */
export function FavoriteButton({ active, onToggle, className, tone = 'floating' }: FavoriteButtonProps) {
  const { t } = useLocale();
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggle();
      }}
      aria-pressed={active}
      aria-label={t(active ? 'recipe.favoriteRemove' : 'recipe.favoriteAdd')}
      title={t(active ? 'recipe.favoriteRemove' : 'recipe.favoriteAdd')}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 ease-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2',
        tone === 'floating'
          ? 'border-line bg-paper/95 shadow-soft backdrop-blur-sm hover:border-burgundy/40 hover:bg-paper'
          : 'border-line-strong bg-paper hover:border-burgundy/50',
        active ? 'text-burgundy' : 'text-ink-muted hover:text-burgundy',
        className,
      )}
    >
      <Heart className={cn('h-[18px] w-[18px] transition-transform duration-200', active && 'scale-110 fill-burgundy')} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

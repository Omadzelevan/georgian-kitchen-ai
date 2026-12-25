import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import type { Recipe } from '@/types';
import { getCategoryBySlug } from '@/data/categories';
import { getRegionBySlug } from '@/data/regions';
import { useLocale } from '@/hooks/useLocale';
import { cn } from '@/lib/utils';
import { artworkForRecipeSlug } from '@/components/FoodArtwork';
import { SmartImage } from '@/components/ui/Feedback';
import { RatingStars } from '@/components/ui/StarRating';
import { FavoriteButton } from './FavoriteButton';

export interface RecipeCardProps {
  recipe: Recipe;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  variant?: 'default' | 'compact';
  className?: string;
  /** Heading level for the recipe title (defaults to h3). */
  titleAs?: 'h2' | 'h3';
}

/** Editorial recipe card: artwork/photo, region + category, title, summary and meta. */
export function RecipeCard({ recipe, favorite = false, onToggleFavorite, variant = 'default', className, titleAs: Title = 'h3' }: RecipeCardProps) {
  const { t, L, duration } = useLocale();
  const region = getRegionBySlug(recipe.regionSlug);
  const category = getCategoryBySlug(recipe.categorySlug);
  const title = L(recipe.title);
  const href = `/recipes/${recipe.slug}`;
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;

  if (variant === 'compact') {
    return (
      <article className={cn('group relative flex gap-4 rounded-sm border border-line bg-paper p-3 transition-colors hover:border-line-strong', className)}>
        <Link to={href} className="relative block h-[88px] w-[104px] shrink-0 overflow-hidden rounded-sm" tabIndex={-1} aria-hidden="true">
          <SmartImage src={recipe.images.main} alt="" variant={artworkForRecipeSlug(recipe.slug)} className="h-full w-full" />
        </Link>
        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-burgundy">{category ? L(category.name) : recipe.categorySlug}</p>
          <Title className="mt-1 pr-8 font-display text-[19px] leading-snug">
            <Link to={href} className="transition-colors hover:text-burgundy">
              {title}
            </Link>
          </Title>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {duration(totalMinutes)}
            {region ? <span className="text-ink-faint">· {L(region.name)}</span> : null}
          </p>
        </div>
        {onToggleFavorite ? (
          <FavoriteButton active={favorite} onToggle={onToggleFavorite} tone="plain" className="absolute right-3 top-3 h-8 w-8" />
        ) : null}
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-sm border border-line bg-paper transition-all duration-300 ease-editorial hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card',
        className,
      )}
    >
      <Link to={href} className="relative block aspect-[4/3] overflow-hidden bg-ivory-200" tabIndex={-1} aria-hidden="true">
        <div className="absolute inset-0 transition-transform duration-700 ease-editorial group-hover:scale-[1.035]">
          <SmartImage src={recipe.images.main} alt={title} variant={artworkForRecipeSlug(recipe.slug)} className="h-full w-full" />
        </div>
        {recipe.isSample ? (
          <span className="absolute bottom-3 left-3 rounded-xs bg-ivory-50/95 px-2 py-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-ink-soft">
            {t('recipe.sampleBadge')}
          </span>
        ) : null}
      </Link>

      {onToggleFavorite ? <FavoriteButton active={favorite} onToggle={onToggleFavorite} className="absolute right-3 top-3" /> : null}

      <div className="flex flex-1 flex-col p-5">
        <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium uppercase tracking-[0.08em] text-burgundy">
          {category ? <span>{L(category.name)}</span> : null}
          {category && region ? <span className="text-ink-faint" aria-hidden="true">·</span> : null}
          {region ? <span className="text-ink-muted">{L(region.name)}</span> : null}
        </p>
        <Title className="mt-2 font-display text-[24px] leading-[1.15]">
          <Link to={href} className="transition-colors hover:text-burgundy">
            <span className="absolute inset-0 z-0" aria-hidden="true" />
            <span className="relative z-10">{title}</span>
          </Link>
        </Title>
        <p className="mt-2 line-clamp-2 flex-1 text-[14px] leading-relaxed text-ink-muted">{L(recipe.summary)}</p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3.5 text-[12.5px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
            {duration(totalMinutes)}
          </span>
          {recipe.ratingCount > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <RatingStars value={recipe.ratingAvg} />
              <span className="font-medium text-ink">{recipe.ratingAvg.toFixed(1)}</span>
              <span className="text-ink-faint">({recipe.ratingCount})</span>
            </span>
          ) : (
            <span className="text-[12px] text-ink-faint">{t(`difficulty.${recipe.difficulty}`)}</span>
          )}
        </div>
      </div>
    </article>
  );
}

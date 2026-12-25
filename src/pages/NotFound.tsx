import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Section';
import { ButtonLink } from '@/components/ui/Button';
import { FoodArtwork } from '@/components/FoodArtwork';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';

export default function NotFoundPage() {
  const { t } = useLocale();
  useSeo({ title: t('notFound.title'), noindex: true });

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto grid max-w-4xl items-center gap-10 sm:grid-cols-2">
        <div className="overflow-hidden rounded-sm border border-line bg-paper shadow-card">
          <div className="aspect-[4/3]">
            <FoodArtwork variant="generic" title={t('notFound.title')} />
          </div>
        </div>
        <div>
          <p className="kicker">{t('notFound.kicker')}</p>
          <h1 className="mt-3 text-[38px] leading-[1.08] sm:text-[46px]">{t('notFound.title')}</h1>
          <p className="mt-4 text-[15.5px] leading-relaxed text-ink-muted">{t('notFound.body')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink to="/">{t('notFound.cta')}</ButtonLink>
            <ButtonLink to="/recipes" variant="outline">
              {t('recipe.backToRecipes')}
            </ButtonLink>
          </div>
          <p className="mt-6 text-[13px] text-ink-muted">
            <Link to="/ai-chef" className="font-medium text-burgundy underline-offset-4 hover:underline">
              {t('nav.aiChef')}
            </Link>
          </p>
        </div>
      </div>
    </Container>
  );
}

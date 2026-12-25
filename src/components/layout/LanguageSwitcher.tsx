import { useLocale } from '@/hooks/useLocale';
import { LOCALE_LABELS, LOCALES } from '@/lib/locale';
import { cn } from '@/lib/utils';

/** Segmented language switcher (Georgian default / English). */
export function LanguageSwitcher({ full = false, className }: { full?: boolean; className?: string }) {
  const { locale, setLanguage, t } = useLocale();
  return (
    <div
      role="group"
      aria-label={t('nav.language')}
      className={cn('inline-flex items-center rounded-sm border border-line-strong bg-paper/60 p-0.5', className)}
    >
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            onClick={() => setLanguage(code)}
            className={cn(
              'rounded-xs px-2.5 py-1 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors',
              active ? 'bg-ink text-ivory-50' : 'text-ink-muted hover:text-ink',
            )}
          >
            {full ? LOCALE_LABELS[code] : code === 'ka' ? 'ქარ' : 'EN'}
          </button>
        );
      })}
    </div>
  );
}

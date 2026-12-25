import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import ka from './locales/ka';
import en from './locales/en';
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, isLocale } from '@/lib/locale';
import type { Locale } from '@/types';

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ka: { translation: ka },
      en: { translation: en },
    },
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: ['ka', 'en'],
    // Georgian is the default; the browser language is intentionally ignored.
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: LOCALE_STORAGE_KEY,
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
    returnNull: false,
  });

function applyDocumentLang(lng: string): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = isLocale(lng) ? lng : DEFAULT_LOCALE;
  }
}

applyDocumentLang(i18n.language);
i18n.on('languageChanged', applyDocumentLang);

/** The active locale as a narrow union type. */
export function activeLocale(): Locale {
  const lng = i18n.resolvedLanguage ?? i18n.language;
  return isLocale(lng) ? lng : DEFAULT_LOCALE;
}

/** Switch language and persist the choice. */
export async function changeLocale(locale: Locale): Promise<void> {
  if (activeLocale() !== locale) {
    await i18n.changeLanguage(locale);
  }
  applyDocumentLang(locale);
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage may be unavailable in private browsing; language still switches for the session.
  }
}

export default i18n;

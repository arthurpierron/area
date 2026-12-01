import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';

/** Languages the app ships translations for. */
export const SUPPORTED_LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Used when the device language is not supported. */
const FALLBACK_LANGUAGE: Language = 'en';

/**
 * Maps a BCP 47 locale (e.g. `fr-FR`) to a supported language.
 *
 * @param locale - Locale tag reported by the device.
 * @returns `'fr'` when the locale starts with `fr`, otherwise `'en'`.
 * @example detectLanguage('fr-CA') // 'fr'
 */
export function detectLanguage(locale: string): Language {
  return locale.toLowerCase().startsWith('fr') ? 'fr' : FALLBACK_LANGUAGE;
}

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: detectLanguage(Intl.DateTimeFormat().resolvedOptions().locale),
  fallbackLng: FALLBACK_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES,
  interpolation: { escapeValue: false }, // React already escapes output
});

/** Shared i18next instance, initialised with the French and English resources. */
export default i18n;

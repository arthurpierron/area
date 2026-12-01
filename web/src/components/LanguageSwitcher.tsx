import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES, type Language } from '../i18n'

// Each language name is written in its own language, with a matching lang
// attribute, so a screen reader pronounces it correctly (WCAG 3.1.2).
const NATIVE_NAMES: Record<Language, string> = { fr: 'Français', en: 'English' }

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()

  return (
    <fieldset className="language-switcher">
      <legend>{t('language.label')}</legend>
      {SUPPORTED_LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          lang={lng}
          aria-pressed={i18n.resolvedLanguage === lng}
          onClick={() => void i18n.changeLanguage(lng)}
        >
          {NATIVE_NAMES[lng]}
        </button>
      ))}
    </fieldset>
  )
}

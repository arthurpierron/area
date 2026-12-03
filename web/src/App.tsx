import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Route, Routes } from 'react-router'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { RegisterPage } from './pages/RegisterPage'

export function App() {
  const { t, i18n } = useTranslation()

  useEffect(() => {
    document.title = t('app.name')
  }, [t, i18n.resolvedLanguage])

  return (
    <>
      <a href="#main" className="skip-link">
        {t('app.skipToContent')}
      </a>
      <header className="site-header">
        <span className="brand">{t('app.name')}</span>
        <nav aria-label={t('app.mainNav')}>
          <ul>
            <li>
              <NavLink to="/" end>
                {t('nav.home')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/about">{t('nav.about')}</NavLink>
            </li>
            <li>
              <NavLink to="/register">{t('nav.register')}</NavLink>
            </li>
          </ul>
        </nav>
        <LanguageSwitcher />
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>
    </>
  )
}

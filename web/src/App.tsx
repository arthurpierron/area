import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Route, Routes, useNavigate } from 'react-router'
import { api } from './api/client'
import { RequireAuth } from './auth/RequireAuth'
import { clearSession } from './auth/session'
import { useSession } from './auth/useSession'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { AboutPage } from './pages/AboutPage'
import { BuilderPage } from './pages/BuilderPage'
import { ConfirmPage } from './pages/ConfirmPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { RunPage } from './pages/RunPage'
import { RunsPage } from './pages/RunsPage'
import { ServicesPage } from './pages/ServicesPage'
import { WorkflowsPage } from './pages/WorkflowsPage'

export function App() {
  const { t, i18n } = useTranslation()
  const session = useSession()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = t('app.name')
  }, [t, i18n.resolvedLanguage])

  async function logout() {
    try {
      await api.POST('/auth/logout')
    } catch {
      // The session is forgotten locally even if the server cannot be reached.
    }
    clearSession()
    navigate('/')
  }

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
            {session && (
              <>
                <li>
                  <NavLink to="/workflows">{t('nav.workflows')}</NavLink>
                </li>
                <li>
                  <NavLink to="/services">{t('nav.services')}</NavLink>
                </li>
              </>
            )}
            <li>
              <NavLink to="/about">{t('nav.about')}</NavLink>
            </li>
            {!session && (
              <>
                <li>
                  <NavLink to="/login">{t('nav.login')}</NavLink>
                </li>
                <li>
                  <NavLink to="/register">{t('nav.register')}</NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>
        {session && (
          <div className="account">
            <span className="muted">{session.user.email}</span>
            <button type="button" onClick={logout}>
              {t('nav.logout')}
            </button>
          </div>
        )}
        <LanguageSwitcher />
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/confirm" element={<ConfirmPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/services" element={<RequireAuth><ServicesPage /></RequireAuth>} />
          <Route path="/workflows" element={<RequireAuth><WorkflowsPage /></RequireAuth>} />
          <Route path="/workflows/new" element={<RequireAuth><BuilderPage /></RequireAuth>} />
          <Route path="/workflows/:workflowId" element={<RequireAuth><BuilderPage key="edit" /></RequireAuth>} />
          <Route path="/workflows/:workflowId/runs" element={<RequireAuth><RunsPage /></RequireAuth>} />
          <Route path="/runs/:runId" element={<RequireAuth><RunPage /></RequireAuth>} />
        </Routes>
      </main>
    </>
  )
}

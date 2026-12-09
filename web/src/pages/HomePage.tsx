import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useSession } from '../auth/useSession'
import { PageHeading } from '../components/PageHeading'

export function HomePage() {
  const { t } = useTranslation()
  const session = useSession()

  return (
    <>
      <PageHeading>{t('home.title')}</PageHeading>
      <p>{t('home.intro')}</p>
      <p>
        {session ? (
          <Link to="/workflows" className="button primary">
            {t('home.ctaSignedIn')}
          </Link>
        ) : (
          <Link to="/register" className="button primary">
            {t('home.cta')}
          </Link>
        )}
      </p>
    </>
  )
}

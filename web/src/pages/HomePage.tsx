import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageHeading } from '../components/PageHeading'

export function HomePage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeading>{t('home.title')}</PageHeading>
      <p>{t('home.intro')}</p>
      <p>
        <Link to="/register" className="button primary">
          {t('home.cta')}
        </Link>
      </p>
    </>
  )
}

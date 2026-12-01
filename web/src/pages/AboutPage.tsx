import { useTranslation } from 'react-i18next'
import { PageHeading } from '../components/PageHeading'

export function AboutPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeading>{t('about.title')}</PageHeading>
      <p>{t('about.body')}</p>
    </>
  )
}

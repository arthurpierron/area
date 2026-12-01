import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeading } from '../components/PageHeading'

export function HomePage() {
  const { t } = useTranslation()
  const [count, setCount] = useState(0)

  return (
    <>
      <PageHeading>{t('home.title')}</PageHeading>
      <p>{t('home.intro')}</p>
      <button type="button" className="primary" onClick={() => setCount((c) => c + 1)}>
        {t('home.createButton')}
      </button>
      {/* Polite live region: the message is announced without stealing focus.
          role="status" is kept over <output>, whose live-region support varies
          between screen readers. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <p role="status" className="status">
        {count > 0 ? t('home.created', { count }) : ''}
      </p>
    </>
  )
}

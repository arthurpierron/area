import { useTranslation } from 'react-i18next'

// Dates of runs in the interface language; "—" when the run has not reached that point.
export function useDateFormat(): (value: string | null | undefined) => string {
  const { i18n } = useTranslation()
  const format = new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: 'short', timeStyle: 'medium' })
  return (value) => (value ? format.format(new Date(value)) : '—')
}

export function duration(start: string | null, end: string | null): number | null {
  if (!start || !end) return null
  return Math.max(0, (Date.parse(end) - Date.parse(start)) / 1000)
}

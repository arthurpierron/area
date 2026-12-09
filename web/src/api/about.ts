import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, toApiError } from './client'
import type { components } from './schema'

export type About = components['schemas']['About']
export type AboutService = components['schemas']['AboutService']
export type NodeType = components['schemas']['NodeType']
export type ParamSpec = components['schemas']['ParamSpec']
export type LocalizedText = components['schemas']['LocalizedText']

// The catalogue does not depend on the user: it is fetched once per page load.
let cached: Promise<About> | null = null

function fetchAbout(): Promise<About> {
  cached ??= api.GET('/about.json').then(({ data, error }) => {
    if (data) return data
    throw toApiError(error)
  })
  cached.catch(() => {
    cached = null
  })
  return cached
}

// For tests: forget the cached catalogue.
export function resetAboutCache(): void {
  cached = null
}

export function useAbout(): { about: About | null; errorCode: string | null; reload: () => void } {
  const [about, setAbout] = useState<About | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    fetchAbout()
      .then((a) => live && setAbout(a))
      .catch((e: unknown) => live && setErrorCode((e as { code?: string }).code ?? toApiError(e).code))
    return () => {
      live = false
    }
  }, [attempt])

  const reload = useCallback(() => {
    setErrorCode(null)
    setAttempt((a) => a + 1)
  }, [])

  return { about, errorCode, reload }
}

// Picks the text in the interface language; the catalogue gives every text in French and English.
export function useLocalize(): (text: LocalizedText | undefined) => string {
  const { i18n } = useTranslation()
  const lang = i18n.resolvedLanguage === 'fr' ? 'fr' : 'en'
  return (text) => (text ? text[lang] : '')
}

// Every node type of the catalogue, by its `type`, with the service that declares it.
export function nodeIndex(about: About): Map<string, { node: NodeType; service: AboutService | null }> {
  const index = new Map<string, { node: NodeType; service: AboutService | null }>()
  for (const service of about.services) {
    for (const node of [...service.actions, ...service.reactions]) index.set(node.type, { node, service })
  }
  for (const node of about.logic) index.set(node.type, { node, service: null })
  return index
}

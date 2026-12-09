import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { resetAboutCache } from '../api/about'
import i18n from '../i18n'

beforeEach(async () => {
  localStorage.clear()
  resetAboutCache()
  await i18n.changeLanguage('fr')
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
import '@testing-library/jest-dom/vitest'

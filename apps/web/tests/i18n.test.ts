import { describe, it, expect } from 'vitest'
import { LOCALES, isLocale, localePath, swapLocale } from '../src/i18n/locales'
import { UI_KEYS, t } from '../src/i18n/ui'
import { PAGE_KEYS, p } from '../src/i18n/pages'

describe('locale paths', () => {
  it('swaps the locale of a deep path', () => {
    expect(swapLocale('/en/services/cybersecurity/', 'ru')).toBe('/ru/services/cybersecurity/')
  })

  it('swaps the locale of a home path', () => {
    expect(swapLocale('/en/', 'fr')).toBe('/fr/')
  })

  it('adds a trailing slash when swapping', () => {
    expect(swapLocale('/ro/contact', 'en')).toBe('/en/contact/')
  })

  it('builds a path from segments', () => {
    expect(localePath('ro', 'services', 'cybersecurity')).toBe('/ro/services/cybersecurity/')
  })

  it('builds the home path', () => {
    expect(localePath('fr')).toBe('/fr/')
  })

  it('knows exactly four locales', () => {
    expect(LOCALES).toEqual(['en', 'ro', 'ru', 'fr'])
    expect(isLocale('ru')).toBe(true)
    expect(isLocale('de')).toBe(false)
  })
})

describe('interface strings', () => {
  it('fills every key in every locale', () => {
    for (const locale of LOCALES) {
      for (const key of UI_KEYS) {
        expect(t(locale, key).trim(), `${locale}.${key}`).not.toBe('')
      }
    }
  })

  it('keeps the tagline the same in every language', () => {
    for (const locale of LOCALES) expect(t(locale, 'tagline')).toBe('Cybersecurity & Engineering')
  })

  it('writes the Russian labels in Cyrillic', () => {
    expect(t('ru', 'bookACall')).toMatch(/[А-яЁё]/)
  })
})

describe('designed page strings', () => {
  it('fills every key in every locale', () => {
    for (const locale of LOCALES) {
      for (const key of PAGE_KEYS) expect(p(locale, key).trim(), `${locale}.${key}`).not.toBe('')
    }
  })

  it('fills placeholders', () => {
    expect(p('en', 'areaServicesH2', { area: 'Cybersecurity' })).toBe('Services in Cybersecurity.')
  })
})

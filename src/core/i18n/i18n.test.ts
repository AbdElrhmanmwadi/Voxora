import { expect, it } from 'vitest'
import ar from '../../i18n/ar.json'
import en from '../../i18n/en.json'
import { translate } from './I18nContext'

const PLURALS = ['zero', 'one', 'two', 'few', 'many', 'other']

function texts(value: object, prefix = ''): Record<string, string> {
  return Object.assign(
    {},
    ...Object.entries(value).map(([key, child]) =>
      typeof child === 'string' || 'other' in child
        ? { [prefix + key]: typeof child === 'string' ? child : child.other }
        : texts(child, `${prefix}${key}.`)
    )
  )
}

const params = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()

it('has the same texts, with the same values in them, in both languages', () => {
  const [english, arabic] = [texts(en), texts(ar)]
  expect(Object.keys(arabic).sort()).toEqual(Object.keys(english).sort())
  for (const key of Object.keys(english)) expect(params(arabic[key]), key).toEqual(params(english[key]))
})

it('has every text the code asks for', () => {
  const sources = import.meta.glob('../../**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })
  const known = new Set(Object.keys(texts(en)))
  const groups = Object.keys(en).join('|')
  const missing = Object.entries(sources as Record<string, string>)
    .filter(([file]) => !file.includes('.test.'))
    .flatMap(([file, code]) =>
      [...code.matchAll(new RegExp(`'((?:${groups})\\.[A-Za-z.]+)'`, 'g'))].map(([, key]) => [file, key])
    )
    .filter(([, key]) => !known.has(key))
  expect(missing).toEqual([])
})

it('picks the plural form the language needs', () => {
  expect(translate('en', 'files.sections', { count: 1 })).toBe('1 section')
  expect(translate('ar', 'files.sections', { count: 2 })).toBe('مقطعان')
  expect(translate('ar', 'files.sections', { count: 5 })).toBe('5 مقاطع')
  expect(translate('ar', 'files.sections', { count: 40 })).toBe('40 مقطعًا')
  const forms = Object.keys(ar.files.sections)
  expect(forms.every((form) => PLURALS.includes(form))).toBe(true)
})

it('passes unknown text through', () => {
  expect(translate('ar', 'Sent by the server.')).toBe('Sent by the server.')
})

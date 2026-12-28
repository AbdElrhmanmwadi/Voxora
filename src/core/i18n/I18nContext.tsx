import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react'
import en from '../../i18n/en.json'
import ar from '../../i18n/ar.json'

export type Language = 'en' | 'ar'

type Translations = {
  en: typeof en
  ar: typeof ar
}

const translations: Translations = { en, ar }

export type TranslationParams = Record<string, string | number>

/** Unknown keys come back unchanged, so text from the server passes through. */
export function translate(language: Language, key: string, params?: TranslationParams): string {
  let value: unknown = translations[language]
  for (const part of key.split('.')) {
    if (!value || typeof value !== 'object' || !(part in value)) return key
    value = (value as Record<string, unknown>)[part]
  }
  // Counted texts hold one form per plural category.
  if (value && typeof value === 'object' && 'other' in value && params?.count !== undefined) {
    const forms = value as Record<string, string>
    value = forms[new Intl.PluralRules(language).select(Number(params.count))] ?? forms.other
  }
  if (typeof value !== 'string') return key
  return value.replace(/\{(\w+)\}/g, (match, name) => String(params?.[name] ?? match))
}

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: TranslationParams) => string
  dir: 'ltr' | 'rtl'
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

const STORAGE_KEY = 'voxora-language'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null
    return stored && (stored === 'en' || stored === 'ar') ? stored : navigator.language.startsWith('ar') ? 'ar' : 'en'
  })

  const dir = language === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = dir
  }, [language, dir])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem(STORAGE_KEY, lang)
  }, [])

  const t = useCallback(
    (key: string, params?: TranslationParams) => translate(language, key, params),
    [language]
  )

  const value = useMemo(() => ({ language, setLanguage, t, dir } as const), [language, setLanguage, t, dir])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider')
  }
  return context
}

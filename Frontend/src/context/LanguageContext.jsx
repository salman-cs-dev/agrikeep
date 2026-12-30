import { createContext, useContext, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { supportedLanguages } from '@/i18n/i18n'

const RTL_LANGUAGES = new Set(['ur'])

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language

  const dir = RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = dir
  }, [language, dir])

  const value = useMemo(
    () => ({
      language,
      dir,
      isRtl: dir === 'rtl',
      supportedLanguages,
      changeLanguage: (lng) => i18n.changeLanguage(lng),
    }),
    [language, dir, i18n],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook belongs next to its provider
export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

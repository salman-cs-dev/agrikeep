import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import env from '@/config/env'
import en from './locales/en.json'
import ur from './locales/ur.json'

export const supportedLanguages = ['en', 'ur']

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ur: { translation: ur },
    },
    fallbackLng: env.defaultLanguage,
    supportedLngs: supportedLanguages,
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'agrikeep_language',
    },
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n

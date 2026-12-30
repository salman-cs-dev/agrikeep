import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/context/LanguageContext'
import styles from './LanguageSwitcher.module.css'

const LANGUAGE_LABELS = {
  en: 'EN',
  ur: 'اردو',
}

export default function LanguageSwitcher({ className = '' }) {
  const { t } = useTranslation()
  const { language, changeLanguage, supportedLanguages } = useLanguage()

  return (
    <div
      className={`${styles.switcher} ${className}`}
      role="group"
      aria-label={t('common.language')}
    >
      {supportedLanguages.map((lng) => (
        <button
          key={lng}
          type="button"
          className={`${styles.option} ${language === lng ? styles.active : ''}`}
          aria-pressed={language === lng}
          onClick={() => changeLanguage(lng)}
        >
          {LANGUAGE_LABELS[lng] ?? lng}
        </button>
      ))}
    </div>
  )
}

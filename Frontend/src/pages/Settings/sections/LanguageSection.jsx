import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/context/LanguageContext'
import shared from './settingsSection.module.css'
import styles from './LanguageSection.module.css'

const LANGUAGE_LABELS = {
  en: 'English',
  ur: 'اردو',
}

export default function LanguageSection() {
  const { t } = useTranslation()
  const { language, changeLanguage, supportedLanguages } = useLanguage()

  return (
    <section className={shared.card}>
      <h2 className={shared.heading}>{t('settings.language.heading')}</h2>
      <p className={shared.description}>{t('settings.language.description')}</p>

      <div className={styles.options} role="group" aria-label={t('common.language')}>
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
    </section>
  )
}

import { useTranslation } from 'react-i18next'
import logo from '@/assets/images/logo_agrikeep.png'
import { version } from '../../../../package.json'
import shared from './settingsSection.module.css'
import styles from './AboutSection.module.css'

export default function AboutSection() {
  const { t } = useTranslation()

  return (
    <section className={shared.card}>
      <h2 className={shared.heading}>{t('settings.about.heading')}</h2>

      <div className={styles.brand}>
        <img src={logo} alt="" className={styles.logo} />
        <div>
          <p className={styles.appName}>{t('common.appName')}</p>
          <p className={styles.version}>{t('settings.about.version', { version })}</p>
        </div>
      </div>

      <p className={shared.description}>{t('settings.about.description')}</p>
    </section>
  )
}

import { useTranslation } from 'react-i18next'
import shared from './settingsSection.module.css'

export default function NotificationsSection() {
  const { t } = useTranslation()

  return (
    <section className={shared.card}>
      <h2 className={shared.heading}>{t('settings.notifications.heading')}</h2>
      <p className={shared.description}>{t('settings.notifications.description')}</p>
    </section>
  )
}

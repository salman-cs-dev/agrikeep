import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { FiDroplet, FiAlertTriangle, FiWind, FiSun, FiCloudSnow, FiSunrise } from 'react-icons/fi'
import styles from './FarmingTipsSection.module.css'

function getTips(weather, t) {
  const tips = []

  if (weather.humidity >= 70) {
    tips.push({ id: 'highHumidity', Icon: FiAlertTriangle, text: t('home.tips.highHumidity') })
  } else if (weather.humidity <= 30) {
    tips.push({ id: 'lowHumidity', Icon: FiDroplet, text: t('home.tips.lowHumidity') })
  } else {
    tips.push({ id: 'moderateHumidity', Icon: FiDroplet, text: t('home.tips.moderateHumidity') })
  }

  if (weather.windSpeedKmh < 10) {
    tips.push({ id: 'calmWind', Icon: FiWind, text: t('home.tips.calmWind') })
  } else {
    tips.push({ id: 'windySpray', Icon: FiWind, text: t('home.tips.windySpray') })
  }

  if (weather.temperature >= 35) {
    tips.push({ id: 'highTemp', Icon: FiSun, text: t('home.tips.highTemp') })
  } else if (weather.temperature <= 10) {
    tips.push({ id: 'coldRisk', Icon: FiCloudSnow, text: t('home.tips.coldRisk') })
  } else {
    tips.push({ id: 'normalIrrigation', Icon: FiSunrise, text: t('home.tips.normalIrrigation') })
  }

  return tips
}

export default function FarmingTipsSection() {
  const { t } = useTranslation()
  const weather = useSelector((state) => state.weather)
  const tips = getTips(weather, t)

  return (
    <section className={styles.section} aria-label={t('home.tips.title')}>
      <h2 className={styles.title}>{t('home.tips.title')}</h2>

      <div className={styles.list}>
        {tips.map(({ id, Icon, text }) => (
          <div key={id} className={styles.item}>
            <span className={styles.icon}>
              <Icon aria-hidden="true" />
            </span>
            <p className={styles.text}>{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

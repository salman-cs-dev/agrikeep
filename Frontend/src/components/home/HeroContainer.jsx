import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FiMapPin, FiSettings, FiPlus } from 'react-icons/fi'
import { WiHumidity, WiThermometer, WiStrongWind, WiDaySunny, WiNightClear } from 'react-icons/wi'
import Avatar from '@/components/common/Avatar'
import LocationModal from './LocationModal'
import { getTodayWeatherApi } from '@/api/weatherApi'
import { setWeather } from '@/features/weather/weatherSlice'
import heroImage from '@/assets/images/hero-farm-field.jpg'
import styles from './HeroContainer.module.css'

/**
 * Dashboard header: greeting + location + today's weather.
 * Weather is fetched from the backend (WeatherAPI.com) using the user's
 * saved profile location; falls back to the Redux defaults until then or
 * if no location is set.
 */
export default function HeroContainer() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const weather = useSelector((state) => state.weather)
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const locationLabel = user?.location?.label

  useEffect(() => {
    if (!locationLabel) return undefined

    let isMounted = true

    getTodayWeatherApi()
      .then(({ data }) => {
        if (isMounted) dispatch(setWeather(data.weather))
      })
      .catch(() => {
        // Keep the last known weather values on failure.
      })

    return () => {
      isMounted = false
    }
  }, [dispatch, locationLabel])

  const locale = i18n.resolvedLanguage ?? i18n.language
  const isDaytime = now.getHours() >= 6 && now.getHours() < 18
  const PeriodIcon = isDaytime ? WiDaySunny : WiNightClear

  const weekday = now.toLocaleDateString(locale, { weekday: 'long' })
  const dateLabel = now.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
  const timeLabel = now.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })
  const periodLabel = isDaytime ? t('home.hero.day') : t('home.hero.night')
  const feelsLikeLabel = `${weather.feelsLike >= 0 ? '+' : ''}${weather.feelsLike}°C`

  const displayName = user?.name ?? t('home.hero.fallbackName')

  return (
    <section
      className={styles.hero}
      aria-label={t('home.hero.greeting', { name: displayName })}
    >
      <img src={heroImage} alt="" className={styles.heroImage} />
      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.topRow}>
        <div className={styles.profile}>
          <Avatar name={displayName} src={user?.profile_image} />
          <div className={styles.profileText}>
            <p className={styles.greeting}>{t('home.hero.greeting', { name: displayName })}</p>
            {user?.location?.label ? (
              <p className={styles.location}>
                <FiMapPin aria-hidden="true" />
                {user.location.label}
              </p>
            ) : (
              <button
                type="button"
                className={styles.addLocationButton}
                onClick={() => setIsLocationModalOpen(true)}
              >
                <FiPlus aria-hidden="true" />
                {t('home.hero.addLocation')}
              </button>
            )}
          </div>
        </div>

        <Link to="/settings" className={styles.settingsButton} aria-label={t('home.hero.settings')}>
          <FiSettings aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.bottomSection}>
        <div className={styles.chipsRow}>
          <span className={styles.chip}>
            <WiHumidity className={styles.chipIcon} aria-hidden="true" />
            {weather.humidity}%
          </span>
          <span className={styles.chip}>
            <WiThermometer className={styles.chipIcon} aria-hidden="true" />
            {feelsLikeLabel}
          </span>
          <span className={styles.chip}>
            <WiStrongWind className={styles.chipIcon} aria-hidden="true" />
            {weather.windSpeedKmh} km/h
          </span>
        </div>

        <div className={styles.bottomRow}>
          <p className={styles.temperature}>{weather.temperature}°C</p>
          <div className={styles.dateBlock}>
            <p className={styles.weekday}>
              <PeriodIcon className={styles.periodIcon} aria-hidden="true" />
              {weekday} {periodLabel}
            </p>
            <p className={styles.datetime}>
              {timeLabel} | {dateLabel}
            </p>
          </div>
        </div>
      </div>

      <LocationModal open={isLocationModalOpen} onClose={() => setIsLocationModalOpen(false)} />
    </section>
  )
}

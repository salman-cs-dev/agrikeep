import { HiOutlineSparkles } from 'react-icons/hi2'
import { useTranslation } from 'react-i18next'
import heroImage from '@/assets/images/hero-farm-field.jpg'
import styles from './AuthLayout.module.css'

/**
 * Shared shell for Login / Sign Up / Forgot Password: the hero image is the
 * full-page background (like the Get Started page), with a badge + heading
 * over it and the form floating in a card near the bottom. `children` is the
 * form content for the current step.
 */
export default function AuthLayout({ title, subtitle, children }) {
  const { t } = useTranslation()

  return (
    <div className={styles.page}>
      <img src={heroImage} alt="" className={styles.heroImage} />
      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.badge}>
        <HiOutlineSparkles className={styles.badgeIcon} aria-hidden="true" />
        {t('common.sustainabilityBadge')}
      </div>

      <div className={styles.content}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        <div className={styles.card}>{children}</div>
      </div>
    </div>
  )
}

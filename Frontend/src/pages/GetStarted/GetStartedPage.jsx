import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FiLogIn, FiUserPlus } from 'react-icons/fi'
import { NavLink } from 'react-router-dom'
import { HiOutlineSparkles } from 'react-icons/hi2'
import Button from '@/components/common/Button'
import LanguageSwitcher from '@/components/common/LanguageSwitcher'
import Seo from '@/components/common/Seo'
import env from '@/config/env'
import heroImage from '@/assets/images/hero-farm-field.jpg'
import logo from '@/assets/images/logo_agrikeep.png'
import styles from './GetStartedPage.module.css'

export default function GetStartedPage() {
  const { t } = useTranslation()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'AgriKeep',
    url: env.siteUrl,
    description: t('getStarted.descriptionPrimary'),
  }

  return (
    <>
      <Seo
        title={t('getStarted.title')}
        description={t('getStarted.descriptionPrimary')}
        path="/"
        jsonLd={jsonLd}
      />

      <main>
        <section className={styles.hero} aria-label={t('getStarted.title')}>
          <img
            src={heroImage}
            alt={t('getStarted.heroImageAlt')}
            className={styles.heroImage}
          />
          <div className={styles.overlay} aria-hidden="true" />

          <div className={styles.topBar}>
              <NavLink to="/" className={styles.brand} aria-label={t('nav.brandAlt')}>
                <img src={logo} alt="" className={styles.brandLogo} />
              </NavLink>
            <LanguageSwitcher />
          </div>

          <div className={styles.badge}>
            <HiOutlineSparkles className={styles.badgeIcon} aria-hidden="true" />
            {t('common.sustainabilityBadge')}
          </div>

          <div className={styles.content}>
            <h1 className={styles.title}>{t('getStarted.title')}</h1>
            <p className={styles.descriptionPrimary}>
              {t('getStarted.descriptionPrimary')}
            </p>
            <p className={styles.descriptionSecondary}>
              {t('getStarted.descriptionSecondary')}
            </p>

            <div className={styles.actions}>
              <div className={styles.mobileActions}>
                <Button variant="outline" to="/login" icon={FiLogIn}>
                  {t('getStarted.login')}
                </Button>
                <Button variant="primary" to="/signup" icon={FiUserPlus}>
                  {t('getStarted.signup')}
                </Button>
              </div>

              <div className={styles.desktopActions}>
                <Button variant="primary" to="/signup" fullWidth={false}>
                  {t('getStarted.createAccount')}
                </Button>
                <p className={styles.loginPrompt}>
                  {t('getStarted.alreadyHaveAccount')}{' '}
                  <Link className={styles.loginLink} to="/login">
                    {t('getStarted.login')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

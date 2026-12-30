import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiArrowLeft } from 'react-icons/fi'
import Seo from '@/components/common/Seo'
import SettingsSidebar from './components/SettingsSidebar'
import ProfileSection from './sections/ProfileSection'
import PasswordSection from './sections/PasswordSection'
import LanguageSection from './sections/LanguageSection'
import NotificationsSection from './sections/NotificationsSection'
import AboutSection from './sections/AboutSection'
import styles from './SettingsPage.module.css'

const TAB_LABEL_KEYS = {
  general: 'settings.nav.general',
  profile: 'settings.nav.profileAccount',
  notifications: 'settings.nav.notifications',
  security: 'settings.nav.security',
  about: 'settings.nav.about',
}

export default function SettingsPage() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState('general')
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)

  const handleTabChange = (key) => {
    setActiveTab(key)
    setMobileDetailOpen(true)
  }

  return (
    <>
      <Seo title={t('settings.title')} description={t('settings.description')} path="/settings" />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <div className={`${styles.headerList} ${mobileDetailOpen ? styles.mobileHidden : ''}`}>
              <h1 className={styles.title}>{t('settings.title')}</h1>
              <p className={styles.subtitle}>{t('settings.description')}</p>
            </div>

            <div className={`${styles.headerDetail} ${mobileDetailOpen ? styles.mobileVisible : ''}`}>
              <button
                type="button"
                className={styles.backButton}
                onClick={() => setMobileDetailOpen(false)}
                aria-label={t('common.back')}
              >
                <FiArrowLeft aria-hidden="true" />
              </button>
              <h1 className={styles.title}>{t(TAB_LABEL_KEYS[activeTab])}</h1>
            </div>
          </div>

          <div className={styles.layout}>
            <div className={`${styles.sidebarPane} ${mobileDetailOpen ? styles.mobileHidden : ''}`}>
              <SettingsSidebar activeTab={activeTab} onTabChange={handleTabChange} />
            </div>

            <div className={`${styles.panel} ${!mobileDetailOpen ? styles.mobileHidden : ''}`}>
              {activeTab === 'general' && <LanguageSection />}
              {activeTab === 'profile' && <ProfileSection />}
              {activeTab === 'notifications' && <NotificationsSection />}
              {activeTab === 'security' && <PasswordSection />}
              {activeTab === 'about' && <AboutSection />}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

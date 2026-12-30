import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { FiSettings, FiUser, FiBell, FiShield, FiInfo, FiLogOut } from 'react-icons/fi'
import { logoutApi } from '@/api/authApi'
import { logout } from '@/features/auth/authSlice'
import styles from './SettingsSidebar.module.css'

const NAV_ITEMS = [
  { key: 'general', labelKey: 'settings.nav.general', Icon: FiSettings },
  { key: 'profile', labelKey: 'settings.nav.profileAccount', Icon: FiUser },
  { key: 'notifications', labelKey: 'settings.nav.notifications', Icon: FiBell },
  { key: 'security', labelKey: 'settings.nav.security', Icon: FiShield },
  { key: 'about', labelKey: 'settings.nav.about', Icon: FiInfo },
]

export default function SettingsSidebar({ activeTab, onTabChange }) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = async () => {
    if (!window.confirm(t('settings.logout.confirm'))) return
    try {
      await logoutApi()
    } catch {
      // Clear local session even if the request fails
    } finally {
      dispatch(logout())
      navigate('/login')
    }
  }

  return (
    <nav className={styles.sidebar} aria-label={t('settings.nav.label')}>
      <ul className={styles.list}>
        {NAV_ITEMS.map(({ key, labelKey, Icon }) => (
          <li key={key}>
            <button
              type="button"
              className={`${styles.item} ${activeTab === key ? styles.active : ''}`}
              aria-current={activeTab === key ? 'page' : undefined}
              onClick={() => onTabChange(key)}
            >
              <Icon className={styles.icon} aria-hidden="true" />
              <span>{t(labelKey)}</span>
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className={styles.logoutItem} onClick={handleLogout}>
        <FiLogOut className={styles.icon} aria-hidden="true" />
        <span>{t('settings.logout.label')}</span>
      </button>
    </nav>
  )
}

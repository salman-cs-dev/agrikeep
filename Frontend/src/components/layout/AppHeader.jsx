import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiHome, FiPackage, FiShoppingBag } from 'react-icons/fi'
import { FaCalculator } from 'react-icons/fa'
import { GiSprout, GiCow } from 'react-icons/gi'
import logo from '@/assets/images/logo_agrikeep.png'
import NotificationBell from '@/components/common/NotificationBell'
import MessagesBell from '@/components/common/MessagesBell'
import styles from './AppHeader.module.css'

const NAV_ITEMS = [
  { to: '/home', labelKey: 'nav.home', Icon: FiHome },
  { to: '/crops', labelKey: 'nav.crops', Icon: GiSprout },
  { to: '/calculator', labelKey: 'nav.calculator', Icon: FaCalculator },
  { to: '/manage-animals', labelKey: 'nav.manageAnimals', Icon: GiCow },
  { to: '/products', labelKey: 'nav.products', Icon: FiPackage },
  { to: '/ads', labelKey: 'nav.ads', Icon: FiShoppingBag },
]

export default function AppHeader() {
  const { t } = useTranslation()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <NavLink to="/home" className={styles.brand} aria-label={t('nav.brandAlt')}>
          <img src={logo} alt="" className={styles.brandLogo} />
        </NavLink>

        <nav className={styles.nav} aria-label={t('nav.label')}>
          {NAV_ITEMS.map(({ to, labelKey, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
            >
              <Icon className={styles.navIcon} aria-hidden="true" />
              <span className={styles.navLabel}>{t(labelKey)}</span>
            </NavLink>
          ))}
          <MessagesBell />
        </nav>

        <div className={styles.actions}>
          <NotificationBell />
        </div>
      </div>
    </header>
  )
}

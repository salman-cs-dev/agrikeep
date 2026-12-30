import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import AppHeader from './AppHeader'
import FloatingCalculator from '@/components/common/FloatingCalculator'
import AwarenessPopup from '@/components/common/AwarenessPopup'
import styles from './AppLayout.module.css'

/**
 * Shell for the main app pages (Home, Crops, Hisab Calculator, Guide, Feedback):
 * top nav bar on desktop, bottom tab bar on mobile.
 */
export default function AppLayout() {
  const [isAwarenessOpen, setIsAwarenessOpen] = useState(true)
  const closeAwareness = useCallback(() => setIsAwarenessOpen(false), [])

  return (
    <div className={styles.shell}>
      <AppHeader />
      <div className={styles.content}>
        <Outlet />
      </div>
      <FloatingCalculator />
      <AwarenessPopup open={isAwarenessOpen} onClose={closeAwareness} />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  )
}

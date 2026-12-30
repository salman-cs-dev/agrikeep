import { useTranslation } from 'react-i18next'
import { FiCheckCircle } from 'react-icons/fi'
import Button from '@/components/common/Button'
import styles from './ResetSuccess.module.css'

export default function ResetSuccess() {
  const { t } = useTranslation()

  return (
    <div className={styles.wrapper}>
      <FiCheckCircle className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>{t('auth.forgotPassword.successTitle')}</p>
      <Button to="/login" variant="primary" fullWidth>
        {t('auth.forgotPassword.backToLogin')}
      </Button>
    </div>
  )
}

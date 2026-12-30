import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { FiCheckCircle } from 'react-icons/fi'
import Button from '@/components/common/Button'
import { toast } from 'react-toastify'
import styles from './FeedbackSuccess.module.css'

export default function FeedbackSuccess({ onReset }) {
  const { t } = useTranslation()

  useEffect(() => {
    toast.success(t('feedback.toast.submitted'))
  }, [t])

  return (
    <div className={styles.wrapper}>
      <FiCheckCircle className={styles.icon} aria-hidden="true" />
      <h2 className={styles.title}>{t('feedback.success.title')}</h2>
      <p className={styles.text}>{t('feedback.success.description')}</p>
      <Button type="button" variant="primary" fullWidth onClick={onReset}>
        {t('feedback.success.resetCta')}
      </Button>
    </div>
  )
}

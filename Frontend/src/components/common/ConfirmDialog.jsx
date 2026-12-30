import { useTranslation } from 'react-i18next'
import Button from '@/components/common/Button'
import styles from './ConfirmDialog.module.css'

/**
 * Generic confirm/cancel dialog for destructive or significant actions
 * (delete, settle, etc). Confirmation only — no auto-clearing side effects.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  danger = false,
  isSubmitting = false,
  error = '',
  onConfirm,
  onClose,
}) {
  const { t } = useTranslation()

  if (!open) return null

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.message}>{message}</p>

        {error && (
          <p className={styles.serverError} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            variant={danger ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? t('common.loading') : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

import { useTranslation } from 'react-i18next'
import { FiCheckCircle, FiInfo } from 'react-icons/fi'
import Button from '@/components/common/Button'
import styles from './feedbackStep.module.css'
import reviewStyles from './ReviewStep.module.css'

export default function ReviewStep({ values, previewUrl, submitError, isSubmitting, onBack, onSubmit }) {
  const { t } = useTranslation()

  return (
    <div className={styles.step}>
      <div className={styles.sectionHeading}>
        <FiCheckCircle aria-hidden="true" />
        <h2>{t('feedback.review.heading')}</h2>
      </div>
      <div className={styles.divider} />

      <p className={reviewStyles.notice}>
        <FiInfo aria-hidden="true" />
        {t('feedback.review.notice')}
      </p>

      <div className={reviewStyles.section}>
        <div className={reviewStyles.sectionTitle}>{t('feedback.personal.heading')}</div>
        <div className={reviewStyles.grid}>
          <div>
            <span className={reviewStyles.label}>{t('feedback.personal.nameLabel')}</span>
            <span className={reviewStyles.value}>{values.name}</span>
          </div>
          <div>
            <span className={reviewStyles.label}>{t('feedback.personal.phoneLabel')}</span>
            <span className={reviewStyles.value}>{values.phone}</span>
          </div>
          <div>
            <span className={reviewStyles.label}>{t('feedback.personal.emailLabel')}</span>
            <span className={reviewStyles.value}>{values.email}</span>
          </div>
        </div>
      </div>

      <div className={reviewStyles.section}>
        <div className={reviewStyles.sectionTitle}>{t('feedback.query.heading')}</div>
        <div className={reviewStyles.stack}>
          <div>
            <span className={reviewStyles.label}>{t('feedback.query.subjectLabel')}</span>
            <span className={reviewStyles.value}>{values.subject}</span>
          </div>
          <div>
            <span className={reviewStyles.label}>{t('feedback.query.descriptionLabel')}</span>
            <p className={reviewStyles.description}>{values.description}</p>
          </div>
          {previewUrl && (
            <div>
              <span className={reviewStyles.label}>{t('feedback.query.imageLabel')}</span>
              <img src={previewUrl} alt="" className={reviewStyles.previewImage} />
            </div>
          )}
        </div>
      </div>

      {submitError && (
        <p className={styles.errorText} role="alert">
          {submitError}
        </p>
      )}

      <div className={styles.actionsRow}>
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
          {t('feedback.actions.back')}
        </Button>
        <Button type="button" variant="primary" onClick={onSubmit} disabled={isSubmitting}>
          {isSubmitting ? t('common.loading') : t('feedback.actions.submit')}
        </Button>
      </div>
    </div>
  )
}

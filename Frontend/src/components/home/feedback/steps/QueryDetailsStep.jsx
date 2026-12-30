import { useTranslation } from 'react-i18next'
import { FiEdit3, FiTag, FiImage } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import TextAreaField from '@/components/common/TextAreaField'
import Button from '@/components/common/Button'
import styles from './feedbackStep.module.css'
import imageStyles from './QueryDetailsStep.module.css'

const MAX_WORDS = 500

export default function QueryDetailsStep({ form, previewUrl, imageError, onImageChange, onBack, onNext }) {
  const { t } = useTranslation()
  const {
    register,
    watch,
    formState: { errors },
  } = form
  const description = watch('description') ?? ''
  const wordCount = description.trim() ? description.trim().split(/\s+/).length : 0

  return (
    <div className={styles.step}>
      <div className={styles.sectionHeading}>
        <FiEdit3 aria-hidden="true" />
        <h2>{t('feedback.query.heading')}</h2>
      </div>
      <div className={styles.divider} />

      <div className={styles.fields}>
        <TextField
          label={t('feedback.query.subjectLabel')}
          icon={FiTag}
          type="text"
          placeholder={t('feedback.query.subjectPlaceholder')}
          error={errors.subject?.message}
          {...register('subject', {
            required: t('validation.subjectRequired'),
            maxLength: { value: 150, message: t('validation.subjectMax') },
          })}
        />

        <TextAreaField
          label={t('feedback.query.descriptionLabel')}
          placeholder={t('feedback.query.descriptionPlaceholder')}
          rows={5}
          error={errors.description?.message}
          hint={t('feedback.query.wordCount', { count: wordCount, max: MAX_WORDS })}
          {...register('description', {
            required: t('validation.descriptionRequired'),
            validate: (value) => {
              const words = value.trim() ? value.trim().split(/\s+/).length : 0
              return words <= MAX_WORDS || t('validation.descriptionMaxWords', { max: MAX_WORDS })
            },
          })}
        />

        <div className={imageStyles.uploadField}>
          <span className={styles.fieldLabel}>{t('feedback.query.imageLabel')}</span>
          <label className={imageStyles.uploadBox}>
            {previewUrl ? (
              <img src={previewUrl} alt="" className={imageStyles.previewImage} />
            ) : (
              <div className={imageStyles.uploadPlaceholder}>
                <FiImage aria-hidden="true" />
                <span>{t('feedback.query.imageUploadHint')}</span>
              </div>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={imageStyles.hiddenInput}
              onChange={onImageChange}
            />
          </label>
          {imageError && (
            <p className={styles.errorText} role="alert">
              {imageError}
            </p>
          )}
        </div>
      </div>

      <div className={styles.actionsRow}>
        <Button type="button" variant="outline" onClick={onBack}>
          {t('feedback.actions.back')}
        </Button>
        <Button type="button" variant="primary" onClick={onNext}>
          {t('feedback.actions.next')}
        </Button>
      </div>
    </div>
  )
}

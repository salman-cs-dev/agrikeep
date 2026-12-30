import { useTranslation } from 'react-i18next'
import { FiUser, FiPhone, FiMail } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import styles from './feedbackStep.module.css'

const PHONE_PATTERN = /^03[0-9]{9}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function PersonalInfoStep({ form, onNext }) {
  const { t } = useTranslation()
  const {
    register,
    formState: { errors },
  } = form

  return (
    <div className={styles.step}>
      <div className={styles.sectionHeading}>
        <FiUser aria-hidden="true" />
        <h2>{t('feedback.personal.heading')}</h2>
      </div>
      <div className={styles.divider} />

      <div className={styles.fields}>
        <TextField
          label={t('feedback.personal.nameLabel')}
          icon={FiUser}
          type="text"
          placeholder={t('feedback.personal.namePlaceholder')}
          autoComplete="name"
          error={errors.name?.message}
          {...register('name', {
            required: t('validation.nameRequired'),
            minLength: { value: 3, message: t('validation.nameMin') },
          })}
        />

        <TextField
          label={t('feedback.personal.phoneLabel')}
          icon={FiPhone}
          type="tel"
          placeholder={t('feedback.personal.phonePlaceholder')}
          autoComplete="tel"
          error={errors.phone?.message}
          {...register('phone', {
            required: t('validation.phoneRequired'),
            pattern: { value: PHONE_PATTERN, message: t('validation.phoneInvalid') },
          })}
        />

        <TextField
          label={t('feedback.personal.emailLabel')}
          icon={FiMail}
          type="email"
          placeholder={t('feedback.personal.emailPlaceholder')}
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', {
            required: t('validation.emailRequired'),
            pattern: { value: EMAIL_PATTERN, message: t('validation.emailInvalid') },
          })}
        />
      </div>

      <Button type="button" variant="primary" fullWidth onClick={onNext}>
        {t('feedback.actions.next')}
      </Button>
    </div>
  )
}

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiLock } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { changePasswordApi } from '@/api/userApi'
import { getErrorMessage } from '@/api/axiosClient'
import shared from './settingsSection.module.css'

export default function PasswordSection() {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })
  const newPassword = watch('newPassword')

  const onSubmit = async ({ currentPassword, newPassword: nextPassword }) => {
    setIsSubmitting(true)
    setServerError('')
    setSuccessMessage('')
    try {
      await changePasswordApi({ currentPassword, newPassword: nextPassword })
      reset()
      setSuccessMessage(t('settings.password.success'))
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={shared.card}>
      <h2 className={shared.heading}>{t('settings.password.heading')}</h2>

      <form className={shared.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <p className={`${shared.banner} ${shared.bannerError}`} role="alert">
            {serverError}
          </p>
        )}
        {successMessage && (
          <p className={`${shared.banner} ${shared.bannerSuccess}`} role="status">
            {successMessage}
          </p>
        )}

        <TextField
          label={t('settings.password.currentLabel')}
          icon={FiLock}
          type="password"
          placeholder={t('settings.password.currentPlaceholder')}
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword', {
            required: t('validation.passwordRequired'),
          })}
        />

        <TextField
          label={t('settings.password.newLabel')}
          icon={FiLock}
          type="password"
          placeholder={t('settings.password.newPlaceholder')}
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register('newPassword', {
            required: t('validation.passwordRequired'),
            minLength: { value: 8, message: t('validation.passwordMinSignup') },
          })}
        />

        <TextField
          label={t('settings.password.confirmLabel')}
          icon={FiLock}
          type="password"
          placeholder={t('settings.password.confirmPlaceholder')}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: t('validation.confirmPasswordRequired'),
            validate: (value) => value === newPassword || t('validation.passwordsMustMatch'),
          })}
        />

        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? t('common.loading') : t('settings.password.save')}
        </Button>
      </form>
    </section>
  )
}

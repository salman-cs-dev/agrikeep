import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiLock } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { resetPasswordApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import formStyles from '@/components/auth/authForm.module.css'

export default function ResetPasswordStep({ resetToken, onReset }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })
  const password = watch('password')

  const onSubmit = async ({ password: newPassword }) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      await resetPasswordApi({ resetToken, newPassword })
      onReset()
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      {serverError && (
        <p className={formStyles.formError} role="alert">
          {serverError}
        </p>
      )}

      <TextField
        label={t('auth.forgotPassword.newPasswordLabel')}
        icon={FiLock}
        type="password"
        placeholder={t('auth.forgotPassword.newPasswordPlaceholder')}
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password', {
          required: t('validation.passwordRequired'),
          minLength: { value: 8, message: t('validation.passwordMinSignup') },
        })}
      />

      <TextField
        label={t('auth.forgotPassword.confirmNewPasswordLabel')}
        icon={FiLock}
        type="password"
        placeholder={t('auth.forgotPassword.confirmNewPasswordPlaceholder')}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword', {
          required: t('validation.confirmPasswordRequired'),
          validate: (value) => value === password || t('validation.passwordsMustMatch'),
        })}
      />

      <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
        {isSubmitting ? t('common.loading') : t('auth.forgotPassword.resetPassword')}
      </Button>
    </form>
  )
}

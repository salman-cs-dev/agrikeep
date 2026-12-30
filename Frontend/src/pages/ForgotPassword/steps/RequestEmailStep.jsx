import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiMail } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { forgotPasswordApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import formStyles from '@/components/auth/authForm.module.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RequestEmailStep({ onSubmitted }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const onSubmit = async ({ email }) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      await forgotPasswordApi({ email })
      onSubmitted(email)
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
        label={t('auth.forgotPassword.emailLabel')}
        icon={FiMail}
        type="email"
        placeholder={t('auth.forgotPassword.emailPlaceholder')}
        autoComplete="email"
        error={errors.email?.message}
        {...register('email', {
          required: t('validation.emailRequired'),
          pattern: { value: EMAIL_PATTERN, message: t('validation.emailInvalid') },
        })}
      />

      <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
        {isSubmitting ? t('common.loading') : t('auth.forgotPassword.sendOtp')}
      </Button>
    </form>
  )
}

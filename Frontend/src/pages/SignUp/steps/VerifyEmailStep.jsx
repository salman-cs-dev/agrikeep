import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { FiHash } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { verifyOtpApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import formStyles from '@/components/auth/authForm.module.css'

export default function VerifyEmailStep({ email, verificationToken }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const onSubmit = async ({ otp }) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      await verifyOtpApi({ otp, verificationToken })
      navigate('/login')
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

      <p className={formStyles.footer}>{email}</p>

      <TextField
        label={t('auth.forgotPassword.otpLabel')}
        icon={FiHash}
        type="text"
        inputMode="numeric"
        maxLength={6}
        placeholder={t('auth.forgotPassword.otpPlaceholder')}
        error={errors.otp?.message}
        {...register('otp', {
          required: t('validation.otpRequired'),
          pattern: { value: /^[0-9]{6}$/, message: t('validation.otpLength') },
        })}
      />

      <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
        {isSubmitting ? t('common.loading') : t('auth.signup.verifySubmit')}
      </Button>
    </form>
  )
}

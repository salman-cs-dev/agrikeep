import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiHash } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { forgotPasswordApi, verifyPasswordResetOtpApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import formStyles from '@/components/auth/authForm.module.css'
import styles from './VerifyOtpStep.module.css'

export default function VerifyOtpStep({ email, onVerified, onChangeEmail }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [resent, setResent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const onSubmit = async ({ otp }) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await verifyPasswordResetOtpApi({ email, otp })
      onVerified(data.resetToken)
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResend = async () => {
    setServerError('')
    try {
      await forgotPasswordApi({ email })
      setResent(true)
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      {serverError && (
        <p className={formStyles.formError} role="alert">
          {serverError}
        </p>
      )}

      <p className={styles.emailNotice}>
        {email}
        <button type="button" className={styles.changeEmail} onClick={onChangeEmail}>
          {t('auth.forgotPassword.changeEmail')}
        </button>
      </p>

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
        {isSubmitting ? t('common.loading') : t('auth.forgotPassword.verifyOtp')}
      </Button>

      <button type="button" className={styles.resend} onClick={handleResend}>
        {resent ? t('auth.forgotPassword.otpResentNotice') : t('auth.forgotPassword.resendOtp')}
      </button>
    </form>
  )
}

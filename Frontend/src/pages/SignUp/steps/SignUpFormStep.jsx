import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FiUser, FiMail, FiLock } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import GoogleButton from '@/components/common/GoogleButton'
import { registerApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import formStyles from '@/components/auth/authForm.module.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUpFormStep({ onRegistered }) {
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

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data: result } = await registerApi({
        name: data.fullName,
        email: data.email,
        password: data.password,
      })
      onRegistered({ email: data.email, verificationToken: result.token })
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <p className={formStyles.formError} role="alert">
            {serverError}
          </p>
        )}

        <TextField
          label={t('auth.signup.nameLabel')}
          icon={FiUser}
          type="text"
          placeholder={t('auth.signup.namePlaceholder')}
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName', {
            required: t('validation.nameRequired'),
            minLength: { value: 2, message: t('validation.nameMin') },
          })}
        />

        <TextField
          label={t('auth.signup.emailLabel')}
          icon={FiMail}
          type="email"
          placeholder={t('auth.signup.emailPlaceholder')}
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', {
            required: t('validation.emailRequired'),
            pattern: { value: EMAIL_PATTERN, message: t('validation.emailInvalid') },
          })}
        />

        <TextField
          label={t('auth.signup.passwordLabel')}
          icon={FiLock}
          type="password"
          placeholder={t('auth.signup.passwordPlaceholder')}
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password', {
            required: t('validation.passwordRequired'),
            minLength: { value: 8, message: t('validation.passwordMinSignup') },
          })}
        />

        <TextField
          label={t('auth.signup.confirmPasswordLabel')}
          icon={FiLock}
          type="password"
          placeholder={t('auth.signup.confirmPasswordPlaceholder')}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: t('validation.confirmPasswordRequired'),
            validate: (value) => value === password || t('validation.passwordsMustMatch'),
          })}
        />

        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
          {isSubmitting ? t('common.loading') : t('auth.signup.submit')}
        </Button>
      </form>

      <div className={formStyles.divider}>
        <span>{t('common.or')}</span>
      </div>

      <GoogleButton />

      <p className={formStyles.footer}>
        {t('auth.signup.haveAccount')}{' '}
        <Link to="/login" className={formStyles.footerLink}>
          {t('auth.signup.loginLink')}
        </Link>
      </p>
    </>
  )
}

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiLock } from 'react-icons/fi'
import { toast } from 'react-toastify'
import AuthLayout from '@/components/auth/AuthLayout'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import GoogleButton from '@/components/common/GoogleButton'
import Seo from '@/components/common/Seo'
import { loginApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import { setCredentials } from '@/features/auth/authSlice'
import formStyles from '@/components/auth/authForm.module.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data: result } = await loginApi({
        email: data.email,
        password: data.password,
      })
      dispatch(setCredentials({ user: result.user }))
      toast.success(t('auth.login.successToast'))
      navigate('/home')
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Seo title={t('auth.login.title')} description={t('auth.login.subtitle')} path="/login" />
      <AuthLayout title={t('auth.login.title')}   subtitle={t('auth.login.subtitle')}>
        <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {serverError && (
            <p className={formStyles.formError} role="alert">
              {serverError}
            </p>
          )}

          <TextField
            label={t('auth.login.emailLabel')}
            icon={FiMail}
            type="email"
            placeholder={t('auth.login.emailPlaceholder')}
            autoComplete="email"
            error={errors.email?.message}
            {...register('email', {
              required: t('validation.emailRequired'),
              pattern: { value: EMAIL_PATTERN, message: t('validation.emailInvalid') },
            })}
          />

          <TextField
            label={t('auth.login.passwordLabel')}
            icon={FiLock}
            type="password"
            placeholder={t('auth.login.passwordPlaceholder')}
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password', {
              required: t('validation.passwordRequired'),
              minLength: { value: 6, message: t('validation.passwordMin') },
            })}
          />

          <Link to="/forgot-password" className={formStyles.linkRight}>
            {t('auth.login.forgotPassword')}
          </Link>

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('auth.login.submit')}
          </Button>
        </form>

        <div className={formStyles.divider}>
          <span>{t('common.or')}</span>
        </div>

        <GoogleButton />

        <p className={formStyles.footer}>
          {t('auth.login.noAccount')}{' '}
          <Link to="/signup" className={formStyles.footerLink}>
            {t('auth.login.signupLink')}
          </Link>
        </p>
      </AuthLayout>
    </>
  )
}

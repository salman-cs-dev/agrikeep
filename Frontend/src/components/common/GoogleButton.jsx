import { useState } from 'react'
import { useGoogleLogin } from '@react-oauth/google'
import { FcGoogle } from 'react-icons/fc'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { googleAuthApi } from '@/api/authApi'
import { getErrorMessage } from '@/api/axiosClient'
import { setCredentials } from '@/features/auth/authSlice'
import env from '@/config/env'
import styles from './GoogleButton.module.css'

// Only mounted when a real client id is configured — useGoogleLogin's effect
// calls Google's initCodeClient() as soon as the GSI script loads, and that
// throws (crashing the whole app, no error boundary aside) if client_id is empty.
function GoogleButtonActive() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const startGoogleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async ({ code }) => {
      setIsLoading(true)
      setError('')
      try {
        const { data } = await googleAuthApi(code)
        dispatch(setCredentials({ user: data.user }))
        navigate('/home')
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setIsLoading(false)
      }
    },
    onError: () => setError(t('auth.googleFailed')),
  })

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.button}
        onClick={() => startGoogleLogin()}
        disabled={isLoading}
      >
        <FcGoogle className={styles.icon} aria-hidden="true" />
        {isLoading ? t('common.loading') : t('auth.continueWithGoogle')}
      </button>
      {error && <p className={styles.notice}>{error}</p>}
    </div>
  )
}

export default function GoogleButton() {
  const { t } = useTranslation()

  if (!env.googleClientId) {
    return (
      <div className={styles.wrapper}>
        <button type="button" className={styles.button} disabled>
          <FcGoogle className={styles.icon} aria-hidden="true" />
          {t('auth.continueWithGoogle')}
        </button>
        <p className={styles.notice}>{t('auth.googleNotConfigured')}</p>
      </div>
    )
  }

  return <GoogleButtonActive />
}

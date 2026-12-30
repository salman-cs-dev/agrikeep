import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import AuthLayout from '@/components/auth/AuthLayout'
import Seo from '@/components/common/Seo'
import RequestEmailStep from './steps/RequestEmailStep'
import VerifyOtpStep from './steps/VerifyOtpStep'
import ResetPasswordStep from './steps/ResetPasswordStep'
import ResetSuccess from './steps/ResetSuccess'

const STEPS = {
  REQUEST_EMAIL: 'request-email',
  VERIFY_OTP: 'verify-otp',
  RESET_PASSWORD: 'reset-password',
  SUCCESS: 'success',
}

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [step, setStep] = useState(STEPS.REQUEST_EMAIL)
  const [email, setEmail] = useState('')
  const [resetToken, setResetToken] = useState('')

  const subtitleByStep = {
    [STEPS.REQUEST_EMAIL]: t('auth.forgotPassword.step1Subtitle'),
    [STEPS.VERIFY_OTP]: t('auth.forgotPassword.step2Subtitle', { email }),
    [STEPS.RESET_PASSWORD]: t('auth.forgotPassword.step3Subtitle'),
    [STEPS.SUCCESS]: t('auth.forgotPassword.successSubtitle'),
  }

  return (
    <>
      <Seo
        title={t('auth.forgotPassword.title')}
        description={t('auth.forgotPassword.step1Subtitle')}
        path="/forgot-password"
      />
      <AuthLayout title={t('auth.forgotPassword.title')} subtitle={subtitleByStep[step]}>
        {step === STEPS.REQUEST_EMAIL && (
          <RequestEmailStep
            onSubmitted={(submittedEmail) => {
              setEmail(submittedEmail)
              setStep(STEPS.VERIFY_OTP)
            }}
          />
        )}

        {step === STEPS.VERIFY_OTP && (
          <VerifyOtpStep
            email={email}
            onVerified={(token) => {
              setResetToken(token)
              setStep(STEPS.RESET_PASSWORD)
            }}
            onChangeEmail={() => setStep(STEPS.REQUEST_EMAIL)}
          />
        )}

        {step === STEPS.RESET_PASSWORD && (
          <ResetPasswordStep resetToken={resetToken} onReset={() => setStep(STEPS.SUCCESS)} />
        )}

        {step === STEPS.SUCCESS && <ResetSuccess />}
      </AuthLayout>
    </>
  )
}

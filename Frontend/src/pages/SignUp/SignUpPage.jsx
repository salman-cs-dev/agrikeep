import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import AuthLayout from '@/components/auth/AuthLayout'
import Seo from '@/components/common/Seo'
import SignUpFormStep from './steps/SignUpFormStep'
import VerifyEmailStep from './steps/VerifyEmailStep'

const STEPS = {
  FORM: 'form',
  VERIFY: 'verify',
}

export default function SignUpPage() {
  const { t } = useTranslation()
  const [step, setStep] = useState(STEPS.FORM)
  const [email, setEmail] = useState('')
  const [verificationToken, setVerificationToken] = useState('')

  const handleRegistered = ({ email: registeredEmail, verificationToken: token }) => {
    setEmail(registeredEmail)
    setVerificationToken(token)
    setStep(STEPS.VERIFY)
  }

  const subtitle =
    step === STEPS.VERIFY
      ? t('auth.signup.verifySubtitle', { email })
      : t('auth.signup.subtitle')

  return (
    <>
      <Seo title={t('auth.signup.title')} description={t('auth.signup.subtitle')} path="/signup" />
      <AuthLayout title={t('auth.signup.title')} subtitle={subtitle}>
        {step === STEPS.FORM && <SignUpFormStep onRegistered={handleRegistered} />}
        {step === STEPS.VERIFY && (
          <VerifyEmailStep email={email} verificationToken={verificationToken} />
        )}
      </AuthLayout>
    </>
  )
}

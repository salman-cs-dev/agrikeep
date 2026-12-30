import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiMessageSquare } from 'react-icons/fi'
import FeedbackIntro from './feedback/FeedbackIntro'
import StepIndicator from './feedback/StepIndicator'
import PersonalInfoStep from './feedback/steps/PersonalInfoStep'
import QueryDetailsStep from './feedback/steps/QueryDetailsStep'
import ReviewStep from './feedback/steps/ReviewStep'
import FeedbackSuccess from './feedback/steps/FeedbackSuccess'
import { submitFeedbackApi } from '@/api/feedbackApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './FeedbackSection.module.css'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

export default function FeedbackSection() {
  const { t } = useTranslation()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imageError, setImageError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const form = useForm({
    mode: 'onBlur',
    defaultValues: { name: '', phone: '', email: '', subject: '', description: '' },
  })

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError(t('feedback.query.imageInvalidType'))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError(t('feedback.query.imageTooLarge'))
      return
    }

    setImageError('')
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const goToStep2 = async () => {
    const valid = await form.trigger(['name', 'phone', 'email'])
    if (valid) setStep(2)
  }

  const goToStep3 = async () => {
    const valid = await form.trigger(['subject', 'description'])
    if (!imageFile) {
      setImageError(t('feedback.query.imageRequired'))
      return
    }
    if (valid) setStep(3)
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('name', values.name.trim())
      formData.append('phone', values.phone.trim())
      formData.append('email', values.email.trim())
      formData.append('subject', values.subject.trim())
      formData.append('description', values.description.trim())
      formData.append('image', imageFile)

      await submitFeedbackApi(formData)
      setSubmitted(true)
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  })

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    form.reset({ name: '', phone: '', email: '', subject: '', description: '' })
    setStep(1)
    setSubmitted(false)
    setPreviewUrl(null)
    setImageFile(null)
    setImageError('')
    setSubmitError('')
  }

  const values = form.getValues()

  return (
    <section className={styles.section} aria-label={t('feedback.page.title')}>
      <div className={styles.grid}>
        <FeedbackIntro />

        <div className={styles.card}>
          <div className={styles.headerBar}>
            <FiMessageSquare className={styles.headerIcon} aria-hidden="true" />
            <h2 className={styles.headerTitle}>{t('feedback.page.title')}</h2>
          </div>

          <div className={styles.body}>
            {submitted ? (
              <FeedbackSuccess onReset={handleReset} />
            ) : (
              <>
                <StepIndicator
                  currentStep={step}
                  steps={[t('feedback.steps.personal'), t('feedback.steps.query'), t('feedback.steps.review')]}
                />

                {step === 1 && <PersonalInfoStep form={form} onNext={goToStep2} />}

                {step === 2 && (
                  <QueryDetailsStep
                    form={form}
                    previewUrl={previewUrl}
                    imageError={imageError}
                    onImageChange={handleImageChange}
                    onBack={() => setStep(1)}
                    onNext={goToStep3}
                  />
                )}

                {step === 3 && (
                  <ReviewStep
                    values={values}
                    previewUrl={previewUrl}
                    submitError={submitError}
                    isSubmitting={isSubmitting}
                    onBack={() => setStep(2)}
                    onSubmit={handleSubmit}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

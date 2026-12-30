import { useEffect, useId, useRef, useState } from 'react'
import { useForm, useWatch, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  FiX,
  FiTag,
  FiCalendar,
  FiCreditCard,
  FiDollarSign,
  FiImage,
} from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import TextAreaField from '@/components/common/TextAreaField'
import SelectField from '@/components/common/SelectField'
import Button from '@/components/common/Button'
import { createAdApi } from '@/api/adsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AdFormModal.module.css'

const AD_TYPES = ['animal', 'tractor', 'equipment', 'other']
const AD_FEE_PER_DAY = 100
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function AdFormModalContent({ onClose, onSaved }) {
  const { t } = useTranslation()
  const fileInputId = useId()
  const objectUrlRef = useRef(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [imageError, setImageError] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      type: '',
      name: '',
      specs: '',
      price: '',
      durationDays: 1,
      paymentConfirmed: false,
    },
  })

  const duration = useWatch({ control, name: 'durationDays' })
  const parsedDuration = Number(duration)
  const isValidDuration =
    Number.isInteger(parsedDuration) && parsedDuration >= 1 && parsedDuration <= 30
  const estimatedFee = isValidDuration ? parsedDuration * AD_FEE_PER_DAY : 0
  const currency = t('common.currency')

  useEffect(
    () => () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    },
    []
  )

  const handleClose = () => {
    if (isSubmitting) return
    onClose()
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError(t('ads.create.imageType'))
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    const objectUrl = URL.createObjectURL(file)
    objectUrlRef.current = objectUrl
    setImageFile(file)
    setPreview(objectUrl)
    setImageError('')
  }

  const handleRemoveImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setImageFile(null)
    setPreview(null)
    setImageError('')
  }

  const onSubmit = async (values) => {
    if (!imageFile) {
      setImageError(t('ads.create.imageRequired'))
      return
    }

    setIsSubmitting(true)
    setServerError('')

    try {
      const formData = new FormData()
      formData.append('type', values.type)
      formData.append('name', values.name.trim())
      formData.append('specs', values.specs?.trim() || '')
      formData.append('price', String(values.price))
      formData.append('durationDays', String(values.durationDays))
      formData.append('paymentConfirmed', 'true')
      formData.append('image', imageFile)

      const { data } = await createAdApi(formData)

      onSaved?.(data.ad)
      onClose()
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="ad-form-title" className={styles.title}>
            {t('ads.create.title')}
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label={t('home.locationModal.close')}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <p className={styles.sectionLabel}>{t('ads.create.sectionLabel')}</p>

          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.grid}>
            <TextField
              label={t('ads.create.nameLabel')}
              icon={FiTag}
              type="text"
              placeholder={t('ads.create.namePlaceholder')}
              error={errors.name?.message}
              {...register('name', { required: t('ads.create.nameRequired') })}
            />

            <Controller
              name="type"
              control={control}
              rules={{ required: t('ads.create.typeRequired') }}
              render={({ field }) => (
                <SelectField
                  label={t('ads.create.typeLabel')}
                  placeholder={t('ads.create.typePlaceholder')}
                  error={errors.type?.message}
                  options={AD_TYPES.map((type) => ({
                    value: type,
                    label: t(`ads.type.${type}`),
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>

          <TextAreaField
            label={t('ads.create.specsLabel')}
            rows={4}
            placeholder={t('ads.create.specsPlaceholder')}
            error={errors.specs?.message}
            {...register('specs')}
          />

          <TextField
            label={t('ads.create.priceLabel')}
            icon={FiDollarSign}
            type="number"
            min="0"
            step="1"
            placeholder={t('ads.create.pricePlaceholder')}
            error={errors.price?.message}
            {...register('price', {
              setValueAs: (value) => (value === '' ? undefined : Number(value)),
              required: t('ads.create.priceRequired'),
              min: { value: 0, message: t('ads.create.priceMin') },
            })}
          />

          <div className={styles.imageUpload}>
            <label htmlFor={fileInputId} className={styles.imageLabel}>
              <FiImage aria-hidden="true" />
              {t('ads.create.imageLabel')}
            </label>
            <input
              id={fileInputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.fileInput}
              onChange={handleImageChange}
            />

            {preview ? (
              <div className={styles.imagePreview}>
                <img src={preview} alt="" />
                <button
                  type="button"
                  className={styles.removeImage}
                  onClick={handleRemoveImage}
                  aria-label={t('ads.create.removeImage')}
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label htmlFor={fileInputId} className={styles.uploadPlaceholder}>
                <FiImage aria-hidden="true" />
                <span>{t('ads.create.imagePlaceholder')}</span>
              </label>
            )}

            {imageError && (
              <p className={styles.fieldError} role="alert">
                {imageError}
              </p>
            )}
          </div>

          <TextField
            label={t('ads.create.durationLabel')}
            icon={FiCalendar}
            type="number"
            min="1"
            max="30"
            step="1"
            placeholder={t('ads.create.durationPlaceholder')}
            error={errors.durationDays?.message}
            {...register('durationDays', {
              setValueAs: (value) => (value === '' ? undefined : Number(value)),
              required: t('ads.create.durationRequired'),
              min: { value: 1, message: t('ads.create.durationMin') },
              max: { value: 30, message: t('ads.create.durationMax') },
              validate: (value) =>
                Number.isInteger(value) || t('ads.create.durationInteger'),
            })}
          />
          <p className={styles.fieldHint}>{t('ads.create.durationHint')}</p>

          <div className={styles.feeBox}>
            <FiCreditCard className={styles.feeIcon} aria-hidden="true" />
            <div className={styles.feeInfo}>
              <span className={styles.feeLabel}>{t('ads.create.feeLabel')}</span>
              <strong className={styles.feeAmount}>
                {currency} {estimatedFee.toLocaleString()}
              </strong>
              <p className={styles.feeHint}>{t('ads.create.feeNote')}</p>
            </div>
          </div>

          <div className={styles.paymentBox}>
            <p className={styles.paymentTitle}>{t('ads.create.paymentTitle')}</p>
            <p className={styles.paymentInstructions}>
              {t('ads.create.paymentInstructions')}
            </p>
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                className={styles.checkbox}
                {...register('paymentConfirmed', {
                  required: t('ads.create.paymentRequired'),
                })}
              />
              <span>{t('ads.create.paymentConfirm')}</span>
            </label>
            {errors.paymentConfirmed && (
              <p className={styles.fieldError} role="alert">
                {errors.paymentConfirmed.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('ads.create.submitCreate')}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function AdFormModal({ open, onClose, onSaved }) {
  if (!open) return null

  return <AdFormModalContent onClose={onClose} onSaved={onSaved} />
}

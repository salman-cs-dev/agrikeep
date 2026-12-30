import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX, FiTag, FiMapPin } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import SelectField from '@/components/common/SelectField'
import Button from '@/components/common/Button'
import { updateCropApi } from '@/api/cropsApi'
import { getErrorMessage } from '@/api/axiosClient'
import { CROP_NAMES } from '@/data/cropNames'
import styles from './AddCropModal.module.css'

export default function EditCropModal({ open, onClose, crop, onUpdated }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  useEffect(() => {
    if (open && crop) {
      reset({
        name: crop.name,
        location: crop.location,
        budget: crop.budget || '',
      })
    }
  }, [open, crop, reset])

  if (!open || !crop) return null

  const handleClose = () => {
    setServerError('')
    onClose()
  }

  const onSubmit = async (values) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await updateCropApi(crop.id, {
        name: values.name,
        location: values.location.trim(),
        budget: values.budget ? Number(values.budget) : 0,
      })
      onUpdated(data.crop)
      handleClose()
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
        aria-labelledby="edit-crop-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="edit-crop-title" className={styles.title}>
            {t('crops.editModal.title')}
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
          <p className={styles.sectionLabel}>{t('crops.modal.sectionLabel')}</p>

          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.grid}>
            <Controller
              name="name"
              control={control}
              rules={{ required: t('crops.modal.nameRequired') }}
              render={({ field }) => (
                <SelectField
                  label={t('crops.modal.nameLabel')}
                  icon={FiTag}
                  placeholder={t('crops.modal.namePlaceholder')}
                  error={errors.name?.message}
                  options={CROP_NAMES.map((name) => ({ value: name, label: name }))}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />

            <TextField
              label={t('crops.modal.locationLabel')}
              icon={FiMapPin}
              type="text"
              placeholder={t('crops.modal.locationPlaceholder')}
              error={errors.location?.message}
              {...register('location', { required: t('crops.modal.locationRequired') })}
            />

            <TextField
              label={t('crops.modal.budgetLabel')}
              type="number"
              min="0"
              step="any"
              placeholder={t('crops.modal.budgetPlaceholder')}
              className={styles.fullWidth}
              error={errors.budget?.message}
              {...register('budget', { min: 0 })}
            />
          </div>

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('crops.editModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX, FiTag } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import SelectField from '@/components/common/SelectField'
import Button from '@/components/common/Button'
import { updateAnimalApi } from '@/api/animalsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddAnimalModal.module.css'

const ANIMAL_TYPES = ['cow', 'buffalo', 'goat', 'sheep', 'horse', 'donkey', 'hen', 'other']

export default function EditAnimalModal({ open, onClose, animal, onUpdated }) {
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
    if (open && animal) {
      reset({
        name: animal.name,
        type: animal.type,
      })
    }
  }, [open, animal, reset])

  if (!open || !animal) return null

  const handleClose = () => {
    setServerError('')
    onClose()
  }

  const onSubmit = async (values) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await updateAnimalApi(animal._id, {
        name: values.name.trim(),
        type: values.type,
      })
      onUpdated(data.animal)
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
        aria-labelledby="edit-animal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="edit-animal-title" className={styles.title}>
            {t('animals.editModal.title')}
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
          <p className={styles.sectionLabel}>{t('animals.modal.sectionLabel')}</p>

          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.grid}>
            <TextField
              label={t('animals.modal.nameLabel')}
              icon={FiTag}
              type="text"
              placeholder={t('animals.modal.namePlaceholder')}
              error={errors.name?.message}
              {...register('name', { required: t('animals.modal.nameRequired') })}
            />

            <Controller
              name="type"
              control={control}
              rules={{ required: t('animals.modal.typeRequired') }}
              render={({ field }) => (
                <SelectField
                  label={t('animals.modal.typeLabel')}
                  placeholder={t('animals.modal.typePlaceholder')}
                  error={errors.type?.message}
                  options={ANIMAL_TYPES.map((type) => ({ value: type, label: t(`animals.types.${type}`) }))}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('animals.editModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

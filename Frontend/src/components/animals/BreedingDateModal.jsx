import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { setAnimalBreedingDateApi } from '@/api/animalsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './BreedingDateModal.module.css'

export default function BreedingDateModal({ open, onClose, animal, onSaved }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const todayIso = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (open && animal) {
      reset({
        date: animal.breedingDate ? animal.breedingDate.split('T')[0] : todayIso,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      const { data } = await setAnimalBreedingDateApi(animal._id, { date: values.date })
      onSaved(data.animal)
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
        aria-labelledby="breeding-date-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="breeding-date-title" className={styles.title}>
            {t('animals.breedingModal.title')}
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

        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            label={t('animals.breedingModal.dateLabel')}
            type="date"
            max={todayIso}
            error={errors.date?.message}
            {...register('date', { required: t('animals.breedingModal.dateRequired') })}
          />

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('animals.breedingModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

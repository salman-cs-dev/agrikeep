import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX, FiUser } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { updatePersonApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddHisabPersonModal.module.css'

export default function EditHisabPersonModal({ open, onClose, person, hisabType, onUpdated }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  useEffect(() => {
    if (open && person) {
      reset({ name: person.name, rate: person.rate, cycleLengthDays: person.cycleLengthDays ?? '' })
    }
  }, [open, person, reset])

  if (!open || !person) return null

  const isMilk = hisabType.icon === 'milk'

  const handleClose = () => {
    setServerError('')
    onClose()
  }

  const onSubmit = async (values) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await updatePersonApi(person.id, {
        name: values.name.trim(),
        rate: Number(values.rate),
        cycleLengthDays:
          isMilk && values.cycleLengthDays ? Number(values.cycleLengthDays) : null,
      })
      onUpdated(data.person)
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
        aria-labelledby="edit-hisab-person-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="edit-hisab-person-title" className={styles.title}>
            {t('calculator.editPersonModal.title')}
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
          <p className={styles.sectionLabel}>{t('calculator.personModal.sectionLabel')}</p>

          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.grid}>
            <TextField
              label={t('calculator.personModal.nameLabel')}
              icon={FiUser}
              type="text"
              placeholder={t('calculator.personModal.namePlaceholder')}
              error={errors.name?.message}
              {...register('name', { required: t('calculator.personModal.nameRequired') })}
            />

            <TextField
              label={t('calculator.personModal.rateLabel', { unit: hisabType.unit })}
              type="number"
              min="0"
              step="any"
              placeholder={t('calculator.personModal.ratePlaceholder')}
              error={errors.rate?.message}
              {...register('rate', { required: t('calculator.personModal.rateRequired'), min: 0 })}
            />

            {isMilk && (
              <TextField
                label={t('calculator.personModal.cycleLengthLabel')}
                type="number"
                min="1"
                max="365"
                step="1"
                placeholder={t('calculator.personModal.cycleLengthPlaceholder')}
                error={errors.cycleLengthDays?.message}
                {...register('cycleLengthDays', {
                  min: { value: 1, message: t('calculator.personModal.cycleLengthInvalid') },
                  max: { value: 365, message: t('calculator.personModal.cycleLengthInvalid') },
                })}
              />
            )}
          </div>

          {isMilk && <p className={styles.hint}>{t('calculator.personModal.cycleLengthHint')}</p>}

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('calculator.editPersonModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

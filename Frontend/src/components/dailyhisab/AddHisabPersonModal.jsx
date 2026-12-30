import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX, FiUser } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { createPersonApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddHisabPersonModal.module.css'

export default function AddHisabPersonModal({ open, onClose, hisabType, onCreated }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  if (!open) return null

  const todayIso = new Date().toISOString().split('T')[0]

  const handleClose = () => {
    reset()
    setServerError('')
    onClose()
  }

  const isMilk = hisabType.icon === 'milk'

  const onSubmit = async (values) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await createPersonApi(hisabType.id, {
        name: values.name.trim(),
        rate: Number(values.rate),
        quantity: Number(values.quantity),
        date: values.date,
        cycleLengthDays:
          isMilk && values.cycleLengthDays ? Number(values.cycleLengthDays) : null,
      })
      onCreated(data.person)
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
        aria-labelledby="add-hisab-person-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-hisab-person-title" className={styles.title}>
            {t('calculator.personModal.title', { type: hisabType.name })}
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

            <TextField
              label={t('calculator.personModal.quantityLabel', { unit: hisabType.unit })}
              type="number"
              min="0"
              step="any"
              placeholder={t('calculator.personModal.quantityPlaceholder')}
              error={errors.quantity?.message}
              {...register('quantity', { required: t('calculator.personModal.quantityRequired'), min: 0 })}
            />

            <TextField
              label={t('calculator.personModal.dateLabel')}
              type="date"
              max={todayIso}
              defaultValue={todayIso}
              error={errors.date?.message}
              {...register('date', { required: t('calculator.personModal.dateRequired') })}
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
            {isSubmitting ? t('common.loading') : t('calculator.personModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

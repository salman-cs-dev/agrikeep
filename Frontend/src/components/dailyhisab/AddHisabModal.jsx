import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX, FiTag, FiHash } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { createHisabTypeApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddHisabModal.module.css'

export default function AddHisabModal({ open, onClose, onCreated }) {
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

  const handleClose = () => {
    reset()
    setServerError('')
    onClose()
  }

  const onSubmit = async (values) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await createHisabTypeApi({ name: values.name.trim(), unit: values.unit.trim() })
      onCreated(data.type)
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
        aria-labelledby="add-hisab-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-hisab-title" className={styles.title}>
            {t('calculator.typeModal.title')}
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
          <p className={styles.sectionLabel}>{t('calculator.typeModal.sectionLabel')}</p>

          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <TextField
            label={t('calculator.typeModal.nameLabel')}
            icon={FiTag}
            type="text"
            placeholder={t('calculator.typeModal.namePlaceholder')}
            error={errors.name?.message}
            {...register('name', { required: t('calculator.typeModal.nameRequired') })}
          />

          <TextField
            label={t('calculator.typeModal.unitLabel')}
            icon={FiHash}
            type="text"
            placeholder={t('calculator.typeModal.unitPlaceholder')}
            error={errors.unit?.message}
            {...register('unit', { required: t('calculator.typeModal.unitRequired') })}
          />

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('calculator.typeModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

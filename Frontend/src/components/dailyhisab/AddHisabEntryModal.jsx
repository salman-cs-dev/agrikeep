import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiX } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { addEntryApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddHisabEntryModal.module.css'

export default function AddHisabEntryModal({ open, onClose, person, onSaved }) {
  const { t, i18n } = useTranslation()
  const [quantity, setQuantity] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open) return null

  const handleClose = () => {
    setQuantity('')
    setError('')
    onClose()
  }

  const todayIso = new Date().toISOString().split('T')[0]
  const locale = i18n.resolvedLanguage ?? i18n.language
  const todayLabel = new Date().toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const numericQuantity = Number(quantity)
  const isValidQuantity = quantity !== '' && Number.isFinite(numericQuantity) && numericQuantity >= 0
  const total = isValidQuantity ? numericQuantity * person.rate : 0

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isValidQuantity) {
      setError(t('calculator.entryModal.quantityRequired'))
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await addEntryApi(person.id, { date: todayIso, quantity: numericQuantity })
      onSaved(data.person)
      handleClose()
    } catch (err) {
      setError(getErrorMessage(err))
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
        aria-labelledby="add-entry-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-entry-title" className={styles.title}>
            {t('calculator.entryModal.title', { name: person.name })}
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

        <p className={styles.dateLine}>
          {t('calculator.entryModal.dateLabel')}: <strong>{todayLabel}</strong>
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label={t('calculator.entryModal.quantityLabel', { unit: person.type.unit })}
            type="number"
            min="0"
            step="any"
            placeholder={t('calculator.entryModal.quantityPlaceholder')}
            error={error}
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value)
              setError('')
            }}
          />

          <div className={styles.totalRow}>
            <span>{t('calculator.entryModal.totalLabel')}</span>
            <span className={styles.totalValue}>
              {t('mandi.currency')} {total.toLocaleString()}
            </span>
          </div>

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('calculator.entryModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

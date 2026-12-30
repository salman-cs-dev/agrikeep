import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiX } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { addCycleDebtPaymentApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddHisabEntryModal.module.css'

export default function AddHisabCycleDebtPaymentModal({ open, onClose, personId, cycle, onSaved }) {
  const { t, i18n } = useTranslation()
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open || !cycle) return null

  const handleClose = () => {
    setAmount('')
    setError('')
    onClose()
  }

  const locale = i18n.resolvedLanguage ?? i18n.language
  const cycleLabel = new Date(cycle.startDate).toLocaleDateString(locale, { month: 'short', day: 'numeric' })
  const remaining = cycle.debtRemaining
  const numericAmount = Number(amount)
  const isValidAmount = amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isValidAmount) {
      setError(t('calculator.paymentModal.amountRequired'))
      return
    }
    if (numericAmount > remaining) {
      setError(t('calculator.paymentModal.amountTooHigh'))
      return
    }

    setIsSubmitting(true)
    try {
      const todayIso = new Date().toISOString().split('T')[0]
      const { data } = await addCycleDebtPaymentApi(personId, cycle.id, { date: todayIso, amount: numericAmount })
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
        aria-labelledby="add-cycle-debt-payment-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-cycle-debt-payment-title" className={styles.title}>
            {t('calculator.cycles.paymentModalTitle', { date: cycleLabel })}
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
          {t('calculator.paymentModal.remainingLabel')}:{' '}
          <strong>
            {t('mandi.currency')} {remaining.toLocaleString()}
          </strong>
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label={t('calculator.paymentModal.amountLabel')}
            type="number"
            min="0"
            max={remaining}
            step="any"
            placeholder={t('calculator.paymentModal.amountPlaceholder')}
            error={error}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setError('')
            }}
          />

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('calculator.paymentModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

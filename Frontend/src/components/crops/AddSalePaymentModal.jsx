import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiX } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { addCropSalePaymentApi } from '@/api/cropsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddExpenseModal.module.css'

export default function AddSalePaymentModal({ open, onClose, crop, sale, onSaved }) {
  const { t } = useTranslation()
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open || !sale) return null

  const handleClose = () => {
    setAmount('')
    setError('')
    onClose()
  }

  const remaining = sale.amountPending
  const numericAmount = Number(amount)
  const isValidAmount = amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isValidAmount) {
      setError(t('crops.saleModal.paymentAmountRequired'))
      return
    }
    if (numericAmount > remaining) {
      setError(t('crops.saleModal.paymentAmountTooHigh'))
      return
    }

    setIsSubmitting(true)
    try {
      const todayIso = new Date().toISOString().split('T')[0]
      const { data } = await addCropSalePaymentApi(crop.id, sale.id, { date: todayIso, amount: numericAmount })
      onSaved(data.crop)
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
        aria-labelledby="add-sale-payment-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-sale-payment-title" className={styles.title}>
            {t('crops.saleModal.paymentTitle', { name: sale.buyerName })}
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
          {t('crops.saleModal.paymentRemainingLabel')}:{' '}
          <strong>
            {t('mandi.currency')} {remaining.toLocaleString()}
          </strong>
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label={t('crops.saleModal.paymentAmountLabel')}
            type="number"
            min="0"
            max={remaining}
            step="any"
            placeholder={t('crops.saleModal.paymentAmountPlaceholder')}
            error={error}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setError('')
            }}
          />

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('crops.saleModal.paymentSubmit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

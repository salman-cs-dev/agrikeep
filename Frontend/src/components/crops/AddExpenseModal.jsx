import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiX } from 'react-icons/fi'
import SelectField from '@/components/common/SelectField'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { addCropExpenseApi } from '@/api/cropsApi'
import { getErrorMessage } from '@/api/axiosClient'
import { EXPENSE_CATEGORIES } from '@/data/expenseCategories'
import styles from './AddExpenseModal.module.css'

export default function AddExpenseModal({ open, onClose, crop, onSaved }) {
  const { t, i18n } = useTranslation()
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open) return null

  const handleClose = () => {
    setAmount('')
    setError('')
    setCategory(EXPENSE_CATEGORIES[0])
    onClose()
  }

  const todayIso = new Date().toISOString().split('T')[0]
  const locale = i18n.resolvedLanguage ?? i18n.language
  const todayLabel = new Date().toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const numericAmount = Number(amount)
  const isValidAmount = amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isValidAmount) {
      setError(t('crops.expenseModal.amountRequired'))
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await addCropExpenseApi(crop.id, { category, amount: numericAmount, date: todayIso })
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
        aria-labelledby="add-expense-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-expense-title" className={styles.title}>
            {t('crops.expenseModal.title')}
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
          {t('crops.expenseModal.dateLabel')}: <strong>{todayLabel}</strong>
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <SelectField
            label={t('crops.expenseModal.categoryLabel')}
            options={EXPENSE_CATEGORIES.map((label) => ({ value: label, label }))}
            value={category}
            onChange={setCategory}
          />

          <TextField
            label={t('crops.expenseModal.amountLabel')}
            type="number"
            min="0"
            step="any"
            placeholder={t('crops.expenseModal.amountPlaceholder')}
            error={error}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setError('')
            }}
          />

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('crops.expenseModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

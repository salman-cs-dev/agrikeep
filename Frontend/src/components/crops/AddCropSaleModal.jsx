import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FiX, FiUser, FiPhone, FiShoppingBag } from 'react-icons/fi'
import TextField from '@/components/common/TextField'
import Button from '@/components/common/Button'
import { addCropSaleApi } from '@/api/cropsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddCropSaleModal.module.css'

export default function AddCropSaleModal({ open, onClose, crop, onSaved }) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  if (!open) return null

  const handleClose = () => {
    reset()
    setServerError('')
    onClose()
  }

  const fillPerBagKg = Number(watch('fillPerBagKg')) || 0
  const totalBags = Number(watch('totalBags')) || 0
  const ratePer40Kg = Number(watch('ratePer40Kg')) || 0
  const totalWeightKg = fillPerBagKg * totalBags
  const totalAmount = (totalWeightKg / 40) * ratePer40Kg
  const currency = t('mandi.currency')

  const onSubmit = async (values) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const { data } = await addCropSaleApi(crop.id, {
        buyerName: values.buyerName.trim(),
        buyerMobile: values.buyerMobile.trim(),
        buyerShopName: values.buyerShopName.trim(),
        fillPerBagKg: Number(values.fillPerBagKg),
        totalBags: Number(values.totalBags),
        ratePer40Kg: Number(values.ratePer40Kg),
      })
      onSaved(data.crop)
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
        aria-labelledby="add-crop-sale-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="add-crop-sale-title" className={styles.title}>
            {t('crops.saleModal.title', { name: crop.name })}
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
          <p className={styles.sectionLabel}>{t('crops.saleModal.buyerSectionLabel')}</p>

          {serverError && (
            <p className={styles.serverError} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.grid}>
            <TextField
              label={t('crops.saleModal.buyerNameLabel')}
              icon={FiUser}
              type="text"
              placeholder={t('crops.saleModal.buyerNamePlaceholder')}
              error={errors.buyerName?.message}
              {...register('buyerName', { required: t('crops.saleModal.buyerNameRequired') })}
            />

            <TextField
              label={t('crops.saleModal.buyerMobileLabel')}
              icon={FiPhone}
              type="tel"
              placeholder={t('crops.saleModal.buyerMobilePlaceholder')}
              error={errors.buyerMobile?.message}
              {...register('buyerMobile', { required: t('crops.saleModal.buyerMobileRequired') })}
            />

            <TextField
              label={t('crops.saleModal.buyerShopNameLabel')}
              icon={FiShoppingBag}
              type="text"
              placeholder={t('crops.saleModal.buyerShopNamePlaceholder')}
              className={styles.fullWidth}
              error={errors.buyerShopName?.message}
              {...register('buyerShopName', { required: t('crops.saleModal.buyerShopNameRequired') })}
            />
          </div>

          <p className={styles.sectionLabel}>{t('crops.saleModal.saleSectionLabel')}</p>

          <div className={styles.grid}>
            <TextField
              label={t('crops.saleModal.fillPerBagLabel')}
              type="number"
              min="0"
              step="any"
              placeholder={t('crops.saleModal.fillPerBagPlaceholder')}
              error={errors.fillPerBagKg?.message}
              {...register('fillPerBagKg', { required: t('crops.saleModal.fillPerBagRequired'), min: 0 })}
            />

            <TextField
              label={t('crops.saleModal.totalBagsLabel')}
              type="number"
              min="0"
              step="1"
              placeholder={t('crops.saleModal.totalBagsPlaceholder')}
              error={errors.totalBags?.message}
              {...register('totalBags', { required: t('crops.saleModal.totalBagsRequired'), min: 0 })}
            />

            <TextField
              label={t('crops.saleModal.rateLabel')}
              type="number"
              min="0"
              step="any"
              placeholder={t('crops.saleModal.ratePlaceholder')}
              className={styles.fullWidth}
              error={errors.ratePer40Kg?.message}
              {...register('ratePer40Kg', { required: t('crops.saleModal.rateRequired'), min: 0 })}
            />
          </div>

          {totalWeightKg > 0 && (
            <div className={styles.totalPreview}>
              <div className={styles.totalRow}>
                <span>{t('crops.saleModal.totalWeightLabel')}</span>
                <strong>{totalWeightKg.toLocaleString()} kg</strong>
              </div>
              <div className={styles.totalRow}>
                <span>{t('crops.saleModal.totalAmountLabel')}</span>
                <strong className={styles.totalAmount}>
                  {currency} {totalAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </strong>
              </div>
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('crops.saleModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}

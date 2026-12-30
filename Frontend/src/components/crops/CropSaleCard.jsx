import { useTranslation } from 'react-i18next'
import { FiPrinter, FiDollarSign } from 'react-icons/fi'
import styles from './CropSaleCard.module.css'

export default function CropSaleCard({ sale, locale, canManage = true, onPrint, onRecordPayment }) {
  const { t } = useTranslation()
  const currency = t('mandi.currency')
  const isFullyPaid = sale.amountPending <= 0
  const formattedDate = new Date(sale.date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div className={styles.identity}>
          <p className={styles.buyerName}>{sale.buyerName}</p>
          <p className={styles.shopName}>{sale.buyerShopName}</p>
        </div>
        <span className={styles.dateBadge}>{formattedDate}</span>
      </div>

      <dl className={styles.details}>
        <div className={styles.detailRow}>
          <dt>{t('crops.saleCard.mobileLabel')}</dt>
          <dd>{sale.buyerMobile}</dd>
        </div>
        <div className={styles.detailRow}>
          <dt>{t('crops.saleCard.fillPerBagLabel')}</dt>
          <dd>{sale.fillPerBagKg} kg</dd>
        </div>
        <div className={styles.detailRow}>
          <dt>{t('crops.saleCard.totalBagsLabel')}</dt>
          <dd>{sale.totalBags}</dd>
        </div>
        <div className={styles.detailRow}>
          <dt>{t('crops.saleCard.rateLabel')}</dt>
          <dd>
            {currency} {sale.ratePer40Kg} / 40kg
          </dd>
        </div>
      </dl>

      <div className={styles.divider} />

      <div className={styles.totalRow}>
        <span className={styles.totalLabel}>{t('crops.saleCard.totalAmountLabel')}</span>
        <span className={styles.totalValue}>
          {currency} {sale.totalAmount.toLocaleString()}
        </span>
      </div>

      <div className={styles.paymentRow}>
        <div className={styles.paymentItem}>
          <span className={styles.paymentLabel}>{t('crops.saleCard.paymentPaidLabel')}</span>
          <span className={styles.paymentValuePaid}>
            {currency} {sale.amountPaid.toLocaleString()}
          </span>
        </div>
        <div className={styles.paymentItem}>
          <span className={styles.paymentLabel}>{t('crops.saleCard.paymentRemainingLabel')}</span>
          <span className={isFullyPaid ? styles.paymentValuePaid : styles.paymentValueDue}>
            {currency} {sale.amountPending.toLocaleString()}
          </span>
        </div>
      </div>

      <div className={styles.actionsRow}>
        {canManage && !isFullyPaid && (
          <button type="button" className={styles.paymentButton} onClick={() => onRecordPayment(sale)}>
            <FiDollarSign aria-hidden="true" />
            {t('crops.saleCard.recordPayment')}
          </button>
        )}
        <button type="button" className={styles.printButton} onClick={() => onPrint(sale)}>
          <FiPrinter aria-hidden="true" />
          {t('crops.saleCard.printReceipt')}
        </button>
      </div>
    </article>
  )
}

import { useTranslation } from 'react-i18next'
import styles from './CropSaleReceipt.module.css'

/**
 * Print-only receipt content. Kept mounted (but visually hidden on screen)
 * so `window.print()` has something to render — see the `.print-only`
 * rules in index.css for how it's swapped in during print media.
 */
export default function CropSaleReceipt({ sale, crop, seller }) {
  const { t, i18n } = useTranslation()

  if (!sale) return null

  const currency = t('mandi.currency')
  const locale = i18n.resolvedLanguage ?? i18n.language
  const formattedDate = new Date(sale.date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className={styles.receipt}>
      <div className={styles.brand}>
        <h1 className={styles.brandName}>{t('common.appName')}</h1>
        <p className={styles.brandTagline}>{t('common.sustainabilityBadge')}</p>
      </div>

      <p className={styles.receiptDate}>{formattedDate}</p>

      <div className={styles.partyGrid}>
        <div>
          <p className={styles.partyLabel}>{t('crops.receipt.sellerLabel')}</p>
          <p className={styles.partyName}>{seller?.name || '—'}</p>
          <p className={styles.partyLine}>
            {t('crops.receipt.mobileLabel')}: {seller?.phone || '—'}
          </p>
        </div>
        <div>
          <p className={styles.partyLabel}>{t('crops.receipt.buyerLabel')}</p>
          <p className={styles.partyName}>{sale.buyerName}</p>
          <p className={styles.partyLine}>
            {t('crops.receipt.mobileLabel')}: {sale.buyerMobile}
          </p>
          <p className={styles.partyLine}>
            {t('crops.receipt.shopLabel')}: {sale.buyerShopName}
          </p>
        </div>
      </div>

      <table className={styles.table}>
        <tbody>
          <tr>
            <td>{t('crops.receipt.cropLabel')}</td>
            <td>{crop?.name}</td>
          </tr>
          <tr>
            <td>{t('crops.receipt.fillPerBagLabel')}</td>
            <td>{sale.fillPerBagKg} kg</td>
          </tr>
          <tr>
            <td>{t('crops.receipt.totalBagsLabel')}</td>
            <td>{sale.totalBags}</td>
          </tr>
          <tr>
            <td>{t('crops.receipt.rateLabel')}</td>
            <td>
              {currency} {sale.ratePer40Kg} / 40kg
            </td>
          </tr>
          <tr>
            <td>{t('crops.receipt.totalWeightLabel')}</td>
            <td>{sale.totalWeightKg.toLocaleString()} kg</td>
          </tr>
        </tbody>
      </table>

      <div className={styles.totalLine} />

      <div className={styles.totalRow}>
        <span>{t('crops.receipt.totalAmountLabel')}</span>
        <strong>
          {currency} {sale.totalAmount.toLocaleString()}
        </strong>
      </div>

      <p className={styles.thankYou}>{t('crops.receipt.thankYou')}</p>
    </div>
  )
}

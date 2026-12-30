import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'
import { HISAB_ICONS, DEFAULT_HISAB_ICON } from '@/data/hisabTypes'
import { getDaysAgo } from '@/utils/hisab'
import styles from './HisabTypeCard.module.css'

export default function HisabTypeCard({ hisabType, summary, onEdit, onDelete }) {
  const { t } = useTranslation()
  const Icon = HISAB_ICONS[hisabType.icon] ?? DEFAULT_HISAB_ICON
  const currency = t('mandi.currency')
  const isDeleteBlocked = summary.totalAmount > 0

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.label}>{t('calculator.card.label')}</p>
          <h3 className={styles.name}>{hisabType.name}</h3>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => onEdit?.(hisabType)}
            aria-label={t('calculator.card.editTypeLabel')}
          >
            <FiEdit2 aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            onClick={() => onDelete?.(hisabType)}
            aria-label={t('calculator.card.deleteTypeLabel')}
            title={isDeleteBlocked ? t('calculator.card.deleteTypeBlocked') : undefined}
            disabled={isDeleteBlocked}
          >
            <FiTrash2 aria-hidden="true" />
          </button>
          <span className={styles.icon}>
            <Icon aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className={styles.divider} />

      <dl className={styles.details}>
        <div className={styles.detailRow}>
          <dt>{t('calculator.card.peopleLabel')}</dt>
          <dd>{summary.peopleCount}</dd>
        </div>
        <div className={styles.detailRow}>
          <dt>{t('calculator.card.totalQuantityLabel')}</dt>
          <dd>
            {summary.totalQuantity} {hisabType.unit}
          </dd>
        </div>
        <div className={styles.detailRow}>
          <dt>{t('calculator.card.lastEntryLabel')}</dt>
          <dd>
            {summary.lastEntryDate
              ? t('calculator.card.daysAgo', { days: getDaysAgo(summary.lastEntryDate) })
              : '—'}
          </dd>
        </div>
      </dl>

      <div className={styles.divider} />

      <div className={styles.expensesRow}>
        <span className={styles.expensesLabel}>{t('calculator.card.totalAmount')}</span>
        <span className={styles.expensesValue}>
          {currency} {summary.totalAmount.toLocaleString()}
        </span>
      </div>

      <Link to={`/calculator/${hisabType.id}`} className={styles.viewButton}>
        {t('calculator.card.viewDetails')}
      </Link>
    </article>
  )
}

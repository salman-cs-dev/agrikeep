import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'
import Avatar from '@/components/common/Avatar'
import { getDaysAgo } from '@/utils/hisab'
import styles from './HisabCard.module.css'

export default function HisabCard({ person, hisabType, onEdit, onDelete }) {
  const { t } = useTranslation()
  const currency = t('mandi.currency')

  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        <div className={styles.coverActions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => onEdit?.(person)}
            aria-label={t('calculator.card.editLabel')}
          >
            <FiEdit2 aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            onClick={() => onDelete?.(person)}
            aria-label={t('calculator.card.deleteLabel')}
          >
            <FiTrash2 aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={styles.identity}>
        <span className={styles.avatarRing}>
          <Avatar name={person.name} size={64} />
        </span>
        <h3 className={styles.name}>{person.name}</h3>
        <p className={styles.typeLabel}>{hisabType.name}</p>
      </div>

      <div className={styles.ledger}>
        <div className={styles.ledgerRow}>
          <span className={styles.ledgerLabel}>{t('calculator.card.rateLabel')}</span>
          <span className={styles.ledgerValue}>
            {currency} {person.rate} / {hisabType.unit}
          </span>
        </div>
        <div className={styles.ledgerRow}>
          <span className={styles.ledgerLabel}>{t('calculator.card.lastEntryLabel')}</span>
          <span className={styles.ledgerValue}>
            {person.lastEntryDate ? t('calculator.card.daysAgo', { days: getDaysAgo(person.lastEntryDate) }) : '—'}
          </span>
        </div>
      </div>

      <div className={styles.totalRow}>
        <span className={styles.totalLabel}>{t('calculator.card.totalAmount')}</span>
        <span className={styles.totalValue}>
          {currency} {person.totalAmount.toLocaleString()}
        </span>
      </div>

      <Link to={`/calculator/${hisabType.id}/${person.id}`} className={styles.viewButton}>
        {t('calculator.card.viewDetails')}
      </Link>
    </article>
  )
}

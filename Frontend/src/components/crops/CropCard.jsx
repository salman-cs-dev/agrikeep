import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiEdit2, FiTrash2, FiTrendingUp, FiUsers } from 'react-icons/fi'
import { getCropAccent } from '@/data/cropTheme'
import styles from './CropCard.module.css'

// Default fallback image if Cloudinary URL fails
const DEFAULT_CROP_IMAGE = 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879567/agrikeep/crops/default.jpg';

export default function CropCard({ crop, onEdit, onDelete }) {
  const { t } = useTranslation()
  const accent = getCropAccent(crop.icon)
  const isPartner = crop.role === 'partner'
  const imageUrl = crop.imageUrl || DEFAULT_CROP_IMAGE;

  const handleImageError = (e) => {
    e.target.src = DEFAULT_CROP_IMAGE;
  };

  return (
    <article
      className={styles.card}
      style={{ '--accent': accent }}
    >
      <div className={styles.hero}>
        <img
          src={imageUrl}
          alt={crop.name}
          className={styles.heroImage}
          onError={handleImageError}
        />
        <div className={styles.heroHeader}>
          <div className={styles.heroTags}>
            <p className={styles.label}>
              {isPartner ? t('crops.card.sharedLabel') : t('crops.card.label')}
            </p>
            {isPartner && (
              <span className={styles.sharedBadge}>
                <FiUsers aria-hidden="true" />
                {t('crops.card.shared')}
              </span>
            )}
          </div>
          {!isPartner && (
            <div className={styles.heroActions}>
              <button
                type="button"
                className={styles.heroIconButton}
                onClick={() => onEdit?.(crop)}
                aria-label={t('crops.card.editLabel')}
              >
                <FiEdit2 aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.heroIconButton} ${styles.heroIconButtonDanger}`}
                onClick={() => onDelete?.(crop)}
                aria-label={t('crops.card.deleteLabel')}
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{crop.name}</h3>

        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt>{t('crops.card.lastActivityLabel')}</dt>
            <dd className={styles.accentValue}>
              {crop.lastActivity}{' '}
              <span className={styles.muted}>
                ({t('crops.card.daysAgo', { days: crop.lastActivityDaysAgo })})
              </span>
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt>{t('crops.card.locationLabel')}</dt>
            <dd>{crop.location}</dd>
          </div>
        </dl>

        <div className={styles.divider} />

        <div className={styles.expensesRow}>
          <div>
            <p className={styles.expensesLabel}>{t('crops.card.totalExpenses')}</p>
            <p className={styles.expensesValue}>
              {t('mandi.currency')} {crop.totalExpenses.toLocaleString()}
            </p>
          </div>
          <span className={styles.expensesIcon}>
            <FiTrendingUp aria-hidden="true" />
          </span>
        </div>

        <Link to={`/crops/${crop.id}`} className={styles.viewButton}>
          {t('crops.card.viewDetails')}
        </Link>
      </div>
    </article>
  )
}

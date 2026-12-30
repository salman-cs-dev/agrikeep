import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'
import { ANIMAL_ICONS, getAnimalAccent } from '@/data/animalTheme'
import styles from './AnimalCard.module.css'

// Default fallback image if Cloudinary URL fails
const DEFAULT_ANIMAL_IMAGE = 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879569/agrikeep/animals/default.jpg';

export default function AnimalCard({ animal, onEdit, onDelete }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? i18n.language
  const Icon = ANIMAL_ICONS[animal.icon]
  const accent = getAnimalAccent(animal.icon)
  const imageUrl = animal.imageUrl || DEFAULT_ANIMAL_IMAGE;

  const handleImageError = (e) => {
    e.target.src = DEFAULT_ANIMAL_IMAGE;
  };

  return (
    <article
      className={styles.card}
      style={{ '--accent': accent }}
    >
      <img
        src={imageUrl}
        alt={animal.name}
        className={styles.heroImage}
        onError={handleImageError}
      />
      <div className={styles.topActions}>
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => onEdit?.(animal)}
          aria-label={t('animals.card.editLabel')}
        >
          <FiEdit2 aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.iconButtonDanger}`}
          onClick={() => onDelete?.(animal)}
          aria-label={t('animals.card.deleteLabel')}
        >
          <FiTrash2 aria-hidden="true" />
        </button>
        {Icon && (
          <span className={styles.badge}>
            <Icon aria-hidden="true" />
          </span>
        )}
      </div>

      <div className={styles.content}>
        <p className={styles.label}>{t('animals.card.label')}</p>
        <h3 className={styles.name}>{animal.name}</h3>

        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt>{t('animals.card.typeLabel')}</dt>
            <dd>{t(`animals.types.${animal.type}`)}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt>{t('animals.card.addedLabel')}</dt>
            <dd>{t('animals.card.daysAgo', { days: animal.addedDaysAgo })}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt>{t('animals.card.breedingLabel')}</dt>
            <dd>
              {animal.breedingDate
                ? new Date(animal.breedingDate).toLocaleDateString(locale, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : t('animals.card.notSet')}
            </dd>
          </div>
        </dl>
      </div>

      <Link to={`/manage-animals/${animal._id}`} className={styles.viewButton}>
        {t('animals.card.viewDetails')}
      </Link>
    </article>
  )
}

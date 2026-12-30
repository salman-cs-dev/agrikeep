import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import styles from './GuideCard.module.css'

export default function GuideCard({ guide }) {
  const { t } = useTranslation()
  const Icon = guide.icon

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <span className={styles.icon}>
          <Icon aria-hidden="true" />
        </span>
        <span className={styles.category}>{t(`guide.category.${guide.category}`)}</span>
      </div>

      <h3 className={styles.title}>{t(guide.titleKey)}</h3>
      <p className={styles.description}>{t(guide.descriptionKey)}</p>

      <Link to={`/guide/${guide.id}`} className={styles.readMore}>
        {t('guide.card.readMore')}
      </Link>
    </article>
  )
}

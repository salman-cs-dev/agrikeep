import Skeleton from '@/components/common/Skeleton'
import styles from './AnimalCard.module.css'

export default function AnimalCardSkeleton() {
  return (
    <article className={styles.card} aria-hidden="true" style={{ backgroundImage: 'none' }}>
      <div className={styles.content}>
        <Skeleton width="4rem" height="0.7rem" />
        <Skeleton width="7rem" height="1.3rem" className={styles.name} />

        <dl className={styles.details}>
          {[0, 1, 2].map((row) => (
            <div className={styles.detailRow} key={row}>
              <Skeleton width="5.5rem" height="0.85rem" />
              <Skeleton width="4rem" height="0.85rem" />
            </div>
          ))}
        </dl>
      </div>

      <Skeleton width="100%" height="2.9rem" radius="0" />
    </article>
  )
}

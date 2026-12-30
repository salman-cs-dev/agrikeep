import Skeleton from '@/components/common/Skeleton'
import styles from './HisabTypeCard.module.css'

export default function HisabTypeCardSkeleton() {
  return (
    <article className={styles.card} aria-hidden="true">
      <div className={styles.header}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <Skeleton width="4rem" height="0.7rem" />
          <Skeleton width="6.5rem" height="1.15rem" />
        </div>
        <Skeleton width="3rem" height="3rem" circle />
      </div>

      <div className={styles.divider} />

      <dl className={styles.details}>
        {[0, 1, 2].map((row) => (
          <div className={styles.detailRow} key={row}>
            <Skeleton width="5.5rem" height="0.85rem" />
            <Skeleton width="4rem" height="0.85rem" />
          </div>
        ))}
      </dl>

      <div className={styles.divider} />

      <div className={styles.expensesRow}>
        <Skeleton width="6rem" height="0.85rem" />
        <Skeleton width="5rem" height="1.15rem" />
      </div>

      <Skeleton width="100%" height="2.65rem" radius="999px" />
    </article>
  )
}

import Skeleton from '@/components/common/Skeleton'
import styles from './HisabCard.module.css'

export default function HisabCardSkeleton() {
  return (
    <article className={styles.card} aria-hidden="true">
      <div className={styles.cover} style={{ backgroundImage: 'none' }} />

      <div className={styles.identity}>
        <span className={styles.avatarRing}>
          <Skeleton width="64px" height="64px" circle />
        </span>
        <div style={{ marginTop: '0.6rem' }}>
          <Skeleton width="7rem" height="1.1rem" />
        </div>
        <div style={{ marginTop: '0.3rem' }}>
          <Skeleton width="5rem" height="0.75rem" />
        </div>
      </div>

      <div className={styles.ledger}>
        {[0, 1].map((row) => (
          <div className={styles.ledgerRow} key={row}>
            <Skeleton width="5.5rem" height="0.85rem" />
            <Skeleton width="4rem" height="0.85rem" />
          </div>
        ))}
      </div>

      <div className={styles.totalRow}>
        <Skeleton width="6rem" height="0.85rem" />
        <Skeleton width="5rem" height="1.15rem" />
      </div>

      <div style={{ margin: '1rem 1.25rem 1.25rem' }}>
        <Skeleton width="100%" height="2.65rem" radius="999px" />
      </div>
    </article>
  )
}

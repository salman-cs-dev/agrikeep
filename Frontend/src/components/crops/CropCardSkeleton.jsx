import Skeleton from '@/components/common/Skeleton'
import styles from './CropCard.module.css'

export default function CropCardSkeleton() {
  return (
    <article className={styles.card} aria-hidden="true">
      <Skeleton width="100%" height="150px" radius="0" />

      <div className={styles.body}>
        <Skeleton width="7rem" height="1.3rem" />

        <dl className={styles.details}>
          {[0, 1].map((row) => (
            <div className={styles.detailRow} key={row}>
              <Skeleton width="5.5rem" height="0.85rem" />
              <Skeleton width="4rem" height="0.85rem" />
            </div>
          ))}
        </dl>

        <div className={styles.divider} />

        <div className={styles.expensesRow}>
          <Skeleton width="6rem" height="0.85rem" />
          <Skeleton width="2.2rem" height="2.2rem" circle />
        </div>

        <Skeleton width="100%" height="2.65rem" radius="999px" />
      </div>
    </article>
  )
}

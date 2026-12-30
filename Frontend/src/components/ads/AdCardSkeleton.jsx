import Skeleton from '@/components/common/Skeleton'
import styles from './AdCardSkeleton.module.css'

export default function AdCardSkeleton({ showActions = false }) {
  return (
    <article className={styles.card} aria-hidden="true">
      <div className={styles.image}>
        <Skeleton width="100%" height="100%" radius="0" />
        {showActions && (
          <div className={styles.topActions}>
            <Skeleton width="2rem" height="2rem" circle />
            <Skeleton width="2rem" height="2rem" circle />
          </div>
        )}
      </div>

      <div className={styles.content}>
        <Skeleton width="80%" height="1rem" />
        <Skeleton width="55%" height="0.8rem" />
        <Skeleton width="45%" height="0.95rem" />
        <Skeleton width="65%" height="0.8rem" />
      </div>

      {showActions && (
        <div className={styles.actions}>
          <Skeleton width="100%" height="2.4rem" radius="999px" />
        </div>
      )}
    </article>
  )
}

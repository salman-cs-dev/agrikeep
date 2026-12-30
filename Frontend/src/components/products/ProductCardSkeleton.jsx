import Skeleton from '@/components/common/Skeleton'
import styles from './ProductCardSkeleton.module.css'

export default function ProductCardSkeleton() {
  return (
    <article className={styles.card} aria-hidden="true">
      <div className={styles.image}>
        <Skeleton width="100%" height="100%" radius="0" />
      </div>

      <div className={styles.content}>
        <Skeleton width="85%" height="0.95rem" />
        <Skeleton width="55%" height="0.75rem" />
        <Skeleton width="40%" height="1.1rem" />
      </div>

      <div className={styles.actions}>
        <Skeleton width="100%" height="2.6rem" radius="999px" />
        <Skeleton width="100%" height="2.6rem" radius="999px" />
      </div>
    </article>
  )
}

import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiShoppingBag, FiTag, FiMapPin } from 'react-icons/fi'
import styles from './ProductCard.module.css'

const PRODUCT_ACCENT = '#2e7d32'

export default function ProductCard({ product }) {
  const { t } = useTranslation()
  const imageUrl = product.images?.[0]?.url
  const hasComparePrice = Boolean(product.compareAtPrice)

  return (
    <article className={styles.card} style={{ '--accent': PRODUCT_ACCENT }}>
      <Link to={`/products/${product.id}`} className={styles.cardLink}>
        <div className={styles.imageWrapper}>
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} className={styles.image} loading="lazy" />
          ) : (
            <div className={styles.placeholder}>
              <FiShoppingBag size={32} aria-hidden="true" />
            </div>
          )}
          {hasComparePrice && (
            <span className={styles.discountBadge}>
              -{Math.round((1 - product.price / product.compareAtPrice) * 100)}%
            </span>
          )}
        </div>

        <div className={styles.content}>
          <h3 className={styles.productName}>{product.name}</h3>
          {product.shop && (
            <div className={styles.shopInfo}>
              <FiMapPin className={styles.shopIcon} aria-hidden="true" />
              <span className={styles.shopName}>{product.shop.name}</span>
            </div>
          )}
          <div className={styles.priceRow}>
            <span className={styles.price}>Rs. {Number(product.price).toLocaleString()}</span>
            {hasComparePrice && (
              <span className={styles.comparePrice}>
                Rs. {Number(product.compareAtPrice).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className={styles.actions}>
        <Link to={`/products/${product.id}`} className={styles.viewDetailsBtn}>
          {t('productShop.viewDetails')}
        </Link>
        {product.shop && (
          <Link to={`/products/shop-details/${product.shop.id}`} className={styles.viewShopBtn}>
            <FiTag className={styles.shopTagIcon} aria-hidden="true" />
            {t('productShop.viewShop')}
          </Link>
        )}
      </div>
    </article>
  )
}

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { FiShoppingBag, FiTag, FiMapPin, FiMail, FiPhone, FiArrowLeft, FiShare2, FiHeart } from 'react-icons/fi'
import { getProductApi } from '@/api/productShopApi'
import { toast } from 'react-toastify'
import styles from './ProductDetailPage.module.css'

export default function ProductDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)

  useEffect(() => {
    let isMounted = true

    getProductApi(id)
      .then(({ data }) => {
        if (isMounted) {
          setProduct(data.product)
          if (data.product.images?.[0]) {
            setSelectedImage(0)
          }
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message)
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [id])

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: product?.description,
          url: window.location.href
        })
      } catch (err) {
        if (err.name !== 'AbortError') {
          toast.error(t('productDetail.shareFailed'))
        }
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success(t('productDetail.linkCopied'))
    }
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeleton}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonText} />
          <div className={styles.skeletonText} style={{ width: '60%' }} />
          <div className={styles.skeletonText} style={{ width: '40%' }} />
          <div className={styles.skeletonText} />
          <div className={styles.skeletonText} style={{ width: '50%' }} />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className={styles.page}>
        <div className={styles.errorState}>
          <FiShoppingBag className={styles.errorIcon} size={64} aria-hidden="true" />
          <h2 className={styles.errorTitle}>{t('productDetail.notFound')}</h2>
          <p className={styles.errorText}>{t('productDetail.notFoundDesc')}</p>
          <Link to="/products" className={styles.backLink}>
            <FiArrowLeft aria-hidden="true" />
            {t('productDetail.backToShop')}
          </Link>
        </div>
      </div>
    )
  }

  const primaryImage = product.images?.[selectedImage]?.url
  const otherImages = product.images?.filter((_, i) => i !== selectedImage) || []

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/products" className={styles.breadcrumbItem}>
          <FiShoppingBag aria-hidden="true" />
          {t('productShop.title')}
        </Link>
        <span className={styles.breadcrumbSeparator} aria-hidden="true">/</span>
        <span className={styles.breadcrumbCurrent} aria-current="page">{product.name}</span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            {primaryImage ? (
              <img src={primaryImage} alt={product.name} />
            ) : (
              <div className={styles.placeholder}>
                <FiShoppingBag size={64} aria-hidden="true" />
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className={styles.thumbnails}>
              <button
                className={`${styles.thumb} ${selectedImage === 0 ? styles.active : ''}`}
                onClick={() => setSelectedImage(0)}
                aria-label={t('productDetail.viewImage', { num: 1 })}
              >
                {primaryImage ? (
                  <img src={primaryImage} alt={`${product.name} 1`} />
                ) : (
                  <div className={styles.placeholder}><FiShoppingBag size={24} aria-hidden="true" /></div>
                )}
              </button>
              {otherImages.map((image, index) => (
                <button
                  key={image.url}
                  className={`${styles.thumb} ${selectedImage === index + 1 ? styles.active : ''}`}
                  onClick={() => setSelectedImage(index + 1)}
                  aria-label={t('productDetail.viewImage', { num: index + 2 })}
                >
                  <img src={image.url} alt={`${product.name} ${index + 2}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.info}>
          {product.shop && (
            <Link to={`/products/shop-details/${product.shop.id}`} className={styles.shopLink}>
              <FiTag className={styles.shopTagIcon} aria-hidden="true" />
              <span>{t('productDetail.soldBy')}</span>
              <strong>{product.shop.name}</strong>
              <FiArrowLeft className={styles.shopArrow} aria-hidden="true" />
            </Link>
          )}

          <h1 className={styles.productName}>{product.name}</h1>

          <div className={styles.priceRow}>
            <span className={styles.price}>
              Rs. {Number(product.price).toLocaleString()}
            </span>
            {product.compareAtPrice && (
              <span className={styles.comparePrice}>
                Rs. {Number(product.compareAtPrice).toLocaleString()}
              </span>
            )}
          </div>

          {product.stock !== undefined && (
            <div className={styles.stock}>
              {product.stock > 0 ? (
                <>
                  <span className={styles.inStock}>
                    <FiTag className={styles.stockIcon} aria-hidden="true" />
                    {t('productDetail.inStock', { count: product.stock })}
                  </span>
                </>
              ) : (
                <span className={styles.outOfStock}>
                  <FiTag className={styles.stockIcon} aria-hidden="true" />
                  {t('productDetail.outOfStock')}
                </span>
              )}
            </div>
          )}

          <div className={styles.divider} />

          <div className={styles.description}>
            <h3 className={styles.sectionTitle}>{t('productDetail.description')}</h3>
            <p className={styles.descText}>{product.description || t('productDetail.noDescription')}</p>
          </div>

          {product.category && (
            <div className={styles.category}>
              <FiTag className={styles.catIcon} aria-hidden="true" />
              <span>{t('productDetail.category')}</span>
              <strong>{product.category.name}</strong>
            </div>
          )}

          <div className={styles.actions}>
            <button className={styles.shareBtn} onClick={handleShare}>
              <FiShare2 aria-hidden="true" />
              <span>{t('productDetail.share')}</span>
            </button>
            <button className={styles.wishlistBtn}>
              <FiHeart aria-hidden="true" />
              <span>{t('productDetail.addToWishlist')}</span>
            </button>
          </div>

          {product.shop && (
            <div className={styles.shopInfoCard}>
              <h3 className={styles.sectionTitle}>{t('productDetail.shopInfo')}</h3>
              <Link to={`/products/shop-details/${product.shop.id}`} className={styles.shopDetailLink}>
                <div className={styles.shopDetailRow}>
                  <FiMapPin className={styles.detailIcon} aria-hidden="true" />
                  <span>{product.shop.city}, {product.shop.address}</span>
                </div>
                <div className={styles.shopDetailRow}>
                  <FiPhone className={styles.detailIcon} aria-hidden="true" />
                  <span>{product.shop.phone}</span>
                </div>
                <div className={styles.shopDetailRow}>
                  <FiMail className={styles.detailIcon} aria-hidden="true" />
                  <span>{product.shop.email}</span>
                </div>
                <FiArrowLeft className={styles.linkArrow} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
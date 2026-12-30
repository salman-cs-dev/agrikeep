import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { FiShoppingBag, FiMapPin, FiPhone, FiMail, FiClock, FiArrowLeft, FiCheck } from 'react-icons/fi'
import { getShopApi } from '@/api/productShopApi'
import styles from './ShopDetailPage.module.css'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function ShopDetailPage() {
  const { t } = useTranslation()
  const { shopId } = useParams()
  const [shop, setShop] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true

    getShopApi(shopId)
      .then(({ data }) => {
        if (isMounted) setShop(data.shop)
      })
      .catch((err) => {
        if (isMounted) setError(err.message)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [shopId])

  const formatOpeningHours = (hours) => {
    if (!hours || Object.keys(hours).length === 0) return null
    return DAYS.map(day => {
      const h = hours[day]
      if (!h || !h.open || !h.close) return null
      return { day, open: h.open, close: h.close }
    }).filter(Boolean)
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeleton}>
          <div className={styles.skeletonHeader}>
            <div className={styles.skeletonLogo} />
            <div className={styles.skeletonText} style={{ width: '40%' }} />
            <div className={styles.skeletonText} style={{ width: '30%' }} />
          </div>
          <div className={styles.skeletonInfo} />
        </div>
      </div>
    )
  }

  if (error || !shop) {
    return (
      <div className={styles.page}>
        <div className={styles.errorState}>
          <FiShoppingBag className={styles.errorIcon} size={64} aria-hidden="true" />
          <h2 className={styles.errorTitle}>{t('shopDetail.notFound')}</h2>
          <p className={styles.errorText}>{t('shopDetail.notFoundDesc')}</p>
          <Link to="/products" className={styles.backLink}>
            <FiArrowLeft aria-hidden="true" />
            {t('shopDetail.backToShop')}
          </Link>
        </div>
      </div>
    )
  }

  const openingHours = formatOpeningHours(shop.openingHours)

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/products" className={styles.breadcrumbItem}>
          <FiShoppingBag aria-hidden="true" />
          {t('productShop.title')}
        </Link>
        <span className={styles.breadcrumbSeparator} aria-hidden="true">/</span>
        <Link to={`/products/shop-details/${shop.id}`} className={styles.breadcrumbItem}>
          <FiShoppingBag aria-hidden="true" />
          {t('shopDetail.title')}
        </Link>
        <span className={styles.breadcrumbSeparator} aria-hidden="true">/</span>
        <span className={styles.breadcrumbCurrent} aria-current="page">{shop.name}</span>
      </nav>

      <div className={styles.layout}>
        <header className={styles.header}>
          {shop.logo ? (
            <img src={shop.logo} alt={shop.name} className={styles.logo} />
          ) : (
            <div className={styles.logoPlaceholder}>
              <FiShoppingBag size={48} aria-hidden="true" />
            </div>
          )}
          <div className={styles.headerInfo}>
            <h1 className={styles.shopName}>{shop.name}</h1>
            {shop.isVerified && (
              <span className={styles.verifiedBadge}>
                <FiCheck aria-hidden="true" />
                {t('shopDetail.verified')}
              </span>
            )}
            <div className={styles.location}>
              <FiMapPin aria-hidden="true" />
              <span>{shop.city}</span>
            </div>
          </div>
        </header>

        <div className={styles.grid}>
          <section className={styles.section} aria-labelledby="contact-heading">
            <h2 id="contact-heading" className={styles.sectionTitle}>
              <FiPhone className={styles.sectionIcon} aria-hidden="true" />
              {t('shopDetail.contactInfo')}
            </h2>
            <div className={styles.infoGrid}>
              <a href={`tel:${shop.phone}`} className={styles.infoItem}>
                <FiPhone className={styles.infoIcon} aria-hidden="true" />
                <div>
                  <span className={styles.infoLabel}>{t('shopDetail.phone')}</span>
                  <span className={styles.infoValue}>{shop.phone}</span>
                </div>
              </a>
              <a href={`mailto:${shop.email}`} className={styles.infoItem}>
                <FiMail className={styles.infoIcon} aria-hidden="true" />
                <div>
                  <span className={styles.infoLabel}>{t('shopDetail.email')}</span>
                  <span className={styles.infoValue}>{shop.email}</span>
                </div>
              </a>
              <div className={styles.infoItem}>
                <FiMapPin className={styles.infoIcon} aria-hidden="true" />
                <div>
                  <span className={styles.infoLabel}>{t('shopDetail.address')}</span>
                  <address className={styles.infoValue}>{shop.address}, {shop.city}</address>
                </div>
              </div>
            </div>
          </section>

          {openingHours && (
            <section className={styles.section} aria-labelledby="hours-heading">
              <h2 id="hours-heading" className={styles.sectionTitle}>
                <FiClock className={styles.sectionIcon} aria-hidden="true" />
                {t('shopDetail.openingHours')}
              </h2>
              <div className={styles.hoursGrid}>
                {openingHours.map(({ day, open, close }) => (
                  <div key={day} className={styles.hoursRow}>
                    <span className={styles.hoursDay}>{t(`common.days.${day.toLowerCase()}`)}</span>
                    <span className={styles.hoursTime}>{open} – {close}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {shop.description && (
            <section className={styles.section} aria-labelledby="about-heading">
              <h2 id="about-heading" className={styles.sectionTitle}>
                <FiShoppingBag className={styles.sectionIcon} aria-hidden="true" />
                {t('shopDetail.about')}
              </h2>
              <p className={styles.description}>{shop.description}</p>
            </section>
          )}

          <section className={styles.section} aria-labelledby="products-heading">
            <div className={styles.sectionHeader}>
              <h2 id="products-heading" className={styles.sectionTitle}>
                <FiShoppingBag className={styles.sectionIcon} aria-hidden="true" />
                {t('shopDetail.products', { count: shop.productCount })}
              </h2>
              <Link to="/products" className={styles.viewAllProducts}>
                {t('shopDetail.viewAllProducts')}
                <FiArrowLeft aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}